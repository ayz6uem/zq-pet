package com.zqpet.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.zqpet.common.exception.BusinessException;
import com.zqpet.common.exception.ErrorCode;
import com.zqpet.entity.dto.ShelterResponseDTO;
import com.zqpet.entity.entity.Pet;
import com.zqpet.entity.entity.Shelter;
import com.zqpet.entity.enums.PetStatus;
import com.zqpet.entity.enums.ShelterStatus;
import com.zqpet.entity.mapper.ShelterMapStructMapper;
import com.zqpet.mapper.PetMapper;
import com.zqpet.mapper.ShelterMapper;
import com.zqpet.service.ShelterService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ShelterServiceImpl implements ShelterService {

    private final ShelterMapper shelterMapper;
    private final PetMapper petMapper;
    private final ShelterMapStructMapper shelterMapperStruct;

    private final Cache<Long, Long> availablePetsCountCache = Caffeine.newBuilder()
            .maximumSize(1000)
            .expireAfterWrite(10, TimeUnit.MINUTES)
            .build();

    @Override
    public List<ShelterResponseDTO> getAllActiveShelters() {
        LambdaQueryWrapper<Shelter> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Shelter::getStatus, ShelterStatus.ACTIVE)
                .orderByAsc(Shelter::getName);

        List<Shelter> shelters = shelterMapper.selectList(wrapper);

        return shelters.stream()
                .map(this::toResponseWithDetails)
                .collect(Collectors.toList());
    }

    @Override
    @Cacheable(value = "shelterDetail", key = "#shelterId", unless = "#result == null")
    public ShelterResponseDTO getShelterById(Long shelterId) {
        Shelter shelter = getShelterEntityById(shelterId);
        return toResponseWithDetails(shelter);
    }

    @Override
    public Shelter getShelterEntityById(Long shelterId) {
        Shelter shelter = shelterMapper.selectById(shelterId);
        if (shelter == null) {
            throw new BusinessException(ErrorCode.SHELTER_NOT_FOUND);
        }
        return shelter;
    }

    @Override
    public List<ShelterResponseDTO> getSheltersNearby(BigDecimal latitude, BigDecimal longitude, Double radiusKm) {
        List<ShelterResponseDTO> allShelters = getAllActiveShelters();

        if (latitude == null || longitude == null || radiusKm == null) {
            return allShelters;
        }

        return allShelters.stream()
                .map(shelter -> {
                    if (shelter.getLatitude() != null && shelter.getLongitude() != null) {
                        double distance = calculateDistance(
                                latitude.doubleValue(),
                                longitude.doubleValue(),
                                shelter.getLatitude().doubleValue(),
                                shelter.getLongitude().doubleValue()
                        );
                        shelter.setDistance(BigDecimal.valueOf(distance));
                    }
                    return shelter;
                })
                .filter(shelter -> shelter.getDistance() == null
                        || shelter.getDistance().compareTo(BigDecimal.valueOf(radiusKm)) <= 0)
                .sorted((a, b) -> {
                    if (a.getDistance() == null) return 1;
                    if (b.getDistance() == null) return -1;
                    return a.getDistance().compareTo(b.getDistance());
                })
                .collect(Collectors.toList());
    }

    private ShelterResponseDTO toResponseWithDetails(Shelter shelter) {
        ShelterResponseDTO response = shelterMapperStruct.toResponse(shelter);

        Long availablePets = availablePetsCountCache.get(shelter.getId(), id -> {
            LambdaQueryWrapper<Pet> petWrapper = new LambdaQueryWrapper<>();
            petWrapper.eq(Pet::getShelterId, id)
                    .eq(Pet::getStatus, PetStatus.AVAILABLE);
            return petMapper.selectCount(petWrapper);
        });

        response.setAvailablePetsCount(availablePets);

        return response;
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int EARTH_RADIUS = 6371;

        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);

        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return Math.round(EARTH_RADIUS * c * 10.0) / 10.0;
    }
}
