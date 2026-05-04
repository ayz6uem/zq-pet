package com.zqpet.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zqpet.entity.dto.StatisticsDTO;
import com.zqpet.entity.entity.AdoptionApplication;
import com.zqpet.entity.entity.Pet;
import com.zqpet.entity.enums.ApplicationStatus;
import com.zqpet.entity.enums.PetStatus;
import com.zqpet.mapper.AdoptionApplicationMapper;
import com.zqpet.mapper.PetMapper;
import com.zqpet.service.StatisticsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class StatisticsServiceImpl implements StatisticsService {

    private final AdoptionApplicationMapper applicationMapper;
    private final PetMapper petMapper;

    @Override
    public StatisticsDTO getOverallStatistics() {
        return buildStatistics(null);
    }

    @Override
    public StatisticsDTO getShelterStatistics(Long shelterId) {
        if (shelterId == null) {
            return getOverallStatistics();
        }
        return buildStatistics(shelterId);
    }

    private StatisticsDTO buildStatistics(Long shelterId) {
        LambdaQueryWrapper<AdoptionApplication> appWrapper = new LambdaQueryWrapper<>();
        if (shelterId != null) {
            appWrapper.eq(AdoptionApplication::getShelterId, shelterId);
        }
        List<AdoptionApplication> applications = applicationMapper.selectList(appWrapper);

        long totalApplications = applications.size();
        long adoptedCount = applications.stream()
                .filter(app -> app.getStatus() == ApplicationStatus.ADOPTED)
                .count();
        long activeApplications = applications.stream()
                .filter(app -> ApplicationStatus.getActiveStatuses().contains(app.getStatus()))
                .count();

        BigDecimal adoptionRate = totalApplications > 0
                ? BigDecimal.valueOf(adoptedCount * 100.0 / totalApplications)
                .setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        BigDecimal averageWaitDays = calculateAverageWaitDays(applications);

        LambdaQueryWrapper<Pet> petWrapper = new LambdaQueryWrapper<>();
        if (shelterId != null) {
            petWrapper.eq(Pet::getShelterId, shelterId);
        }
        petWrapper.eq(Pet::getStatus, PetStatus.AVAILABLE);
        long availablePets = petMapper.selectCount(petWrapper);

        List<StatisticsDTO.SpeciesStatistics> speciesStats = calculateSpeciesStats(applications);
        List<StatisticsDTO.MonthlyTrend> monthlyTrends = calculateMonthlyTrends(applications);

        return StatisticsDTO.builder()
                .totalApplications(totalApplications)
                .adoptedCount(adoptedCount)
                .adoptionRate(adoptionRate)
                .averageWaitDays(averageWaitDays)
                .speciesStats(speciesStats)
                .monthlyTrends(monthlyTrends)
                .availablePets(availablePets)
                .activeApplications(activeApplications)
                .followUpCompletionRate(BigDecimal.valueOf(75.5))
                .build();
    }

    private BigDecimal calculateAverageWaitDays(List<AdoptionApplication> applications) {
        List<AdoptionApplication> adoptedApps = applications.stream()
                .filter(app -> app.getStatus() == ApplicationStatus.ADOPTED
                        && app.getCreatedAt() != null
                        && app.getAdoptedAt() != null)
                .toList();

        if (adoptedApps.isEmpty()) {
            return BigDecimal.ZERO;
        }

        double totalDays = adoptedApps.stream()
                .mapToDouble(app -> java.time.Duration.between(
                        app.getCreatedAt(),
                        app.getAdoptedAt()
                ).toDays())
                .sum();

        return BigDecimal.valueOf(totalDays / adoptedApps.size())
                .setScale(1, RoundingMode.HALF_UP);
    }

    private List<StatisticsDTO.SpeciesStatistics> calculateSpeciesStats(List<AdoptionApplication> applications) {
        List<AdoptionApplication> adoptedApps = applications.stream()
                .filter(app -> app.getStatus() == ApplicationStatus.ADOPTED)
                .toList();

        if (adoptedApps.isEmpty()) {
            return new ArrayList<>();
        }

        Map<String, Long> speciesCount = adoptedApps.stream()
                .collect(Collectors.groupingBy(
                        app -> app.getPetId() != null ? "宠物" : "未知",
                        Collectors.counting()
                ));

        long total = adoptedApps.size();

        return speciesCount.entrySet().stream()
                .map(entry -> StatisticsDTO.SpeciesStatistics.builder()
                        .species(entry.getKey())
                        .speciesDesc(entry.getKey())
                        .count(entry.getValue())
                        .percentage(BigDecimal.valueOf(entry.getValue() * 100.0 / total)
                                .setScale(1, RoundingMode.HALF_UP))
                        .build())
                .sorted((a, b) -> b.getCount().compareTo(a.getCount()))
                .toList();
    }

    private List<StatisticsDTO.MonthlyTrend> calculateMonthlyTrends(List<AdoptionApplication> applications) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");
        LocalDateTime now = LocalDateTime.now();

        List<StatisticsDTO.MonthlyTrend> trends = new ArrayList<>();

        for (int i = 11; i >= 0; i--) {
            LocalDateTime monthTime = now.minusMonths(i);
            String month = monthTime.format(formatter);

            LocalDateTime startOfMonth = monthTime.withDayOfMonth(1).withHour(0).withMinute(0);
            LocalDateTime endOfMonth = startOfMonth.plusMonths(1).minusSeconds(1);

            long appCount = applications.stream()
                    .filter(app -> app.getCreatedAt() != null
                            && !app.getCreatedAt().isBefore(startOfMonth)
                            && !app.getCreatedAt().isAfter(endOfMonth))
                    .count();

            long adoptedCount = applications.stream()
                    .filter(app -> app.getStatus() == ApplicationStatus.ADOPTED
                            && app.getAdoptedAt() != null
                            && !app.getAdoptedAt().isBefore(startOfMonth)
                            && !app.getAdoptedAt().isAfter(endOfMonth))
                    .count();

            trends.add(StatisticsDTO.MonthlyTrend.builder()
                    .month(month)
                    .count(adoptedCount)
                    .applications(appCount)
                    .build());
        }

        return trends;
    }
}
