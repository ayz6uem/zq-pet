package com.zqpet.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zqpet.entity.dto.MatchingResultDTO;
import com.zqpet.entity.dto.PetResponseDTO;
import com.zqpet.entity.entity.AdopterProfile;
import com.zqpet.entity.entity.Pet;
import com.zqpet.entity.entity.PetMatchingScore;
import com.zqpet.entity.enums.*;
import com.zqpet.entity.mapper.PetMapStructMapper;
import com.zqpet.mapper.AdopterProfileMapper;
import com.zqpet.mapper.PetMapper;
import com.zqpet.mapper.PetMatchingScoreMapper;
import com.zqpet.service.PetMatchingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PetMatchingServiceImpl implements PetMatchingService {

    private final PetMapper petMapper;
    private final AdopterProfileMapper adopterProfileMapper;
    private final PetMatchingScoreMapper matchingScoreMapper;
    private final PetMapStructMapper petMapStructMapper;

    private static final int WEIGHT_HOUSING = 25;
    private static final int WEIGHT_EXPERIENCE = 20;
    private static final int WEIGHT_CHILDREN = 15;
    private static final int WEIGHT_OTHER_PETS = 15;
    private static final int WEIGHT_SCHEDULE = 10;
    private static final int WEIGHT_PET_NEEDS = 15;

    @Override
    public PetMatchingScore calculateMatchScore(Pet pet, AdopterProfile adopter) {
        List<PetMatchingScore.MatchingFactor> factors = calculateMatchingFactors(pet, adopter);
        int totalScore = calculateTotalScore(factors);

        PetMatchingScore score = PetMatchingScore.builder()
                .petId(pet.getId())
                .adopterId(adopter.getId())
                .score(totalScore)
                .factors(factors)
                .calculatedAt(LocalDateTime.now())
                .build();

        matchingScoreMapper.insert(score);
        log.info("宠物 {} 与领养人 {} 的匹配度计算完成: {} 分", pet.getName(), adopter.getName(), totalScore);

        return score;
    }

    @Override
    public List<PetMatchingScore.MatchingFactor> calculateMatchingFactors(Pet pet, AdopterProfile adopter) {
        List<PetMatchingScore.MatchingFactor> factors = new ArrayList<>();

        factors.add(calculateHousingFactor(pet, adopter));
        factors.add(calculateExperienceFactor(pet, adopter));
        factors.add(calculateChildrenFactor(pet, adopter));
        factors.add(calculateOtherPetsFactor(pet, adopter));
        factors.add(calculateScheduleFactor(pet, adopter));
        factors.add(calculatePetNeedsFactor(pet, adopter));

        return factors;
    }

    @Override
    public int calculateTotalScore(List<PetMatchingScore.MatchingFactor> factors) {
        int totalScore = factors.stream()
                .mapToInt(f -> f.getScore() * f.getWeight() / 100)
                .sum();

        return Math.min(100, Math.max(0, totalScore));
    }

    private PetMatchingScore.MatchingFactor calculateHousingFactor(Pet pet, AdopterProfile adopter) {
        HousingType housingType = adopter.getHousingType();
        int baseScore = housingType != null ? housingType.getMatchingScore() : 5;

        Species species = pet.getSpecies();
        int speciesAdjustment = switch (species) {
            case DOG -> housingType == HousingType.HOUSE ? 2 : (housingType == HousingType.DORM ? -2 : 0);
            case CAT -> 0;
            case RABBIT, HAMSTER, BIRD, OTHER -> 1;
        };

        int score = Math.max(0, Math.min(10, baseScore + speciesAdjustment));
        boolean isMatched = score >= 7;

        return PetMatchingScore.MatchingFactor.builder()
                .name("住房类型")
                .description("住房空间是否适合饲养该宠物")
                .score(score * 10)
                .weight(WEIGHT_HOUSING)
                .isMatched(isMatched)
                .build();
    }

    private PetMatchingScore.MatchingFactor calculateExperienceFactor(Pet pet, AdopterProfile adopter) {
        ExperienceLevel experience = adopter.getExperienceLevel();
        int baseScore = experience != null ? experience.getMatchingScore() : 5;

        boolean isSpecialNeeds = pet.getHealthStatus() == HealthStatus.SPECIAL_NEEDS;
        int needsAdjustment = isSpecialNeeds ? (experience == ExperienceLevel.EXPERIENCED ? 2 : -2) : 0;

        int score = Math.max(0, Math.min(10, baseScore + needsAdjustment));
        boolean isMatched = !isSpecialNeeds || experience == ExperienceLevel.EXPERIENCED;

        return PetMatchingScore.MatchingFactor.builder()
                .name("养宠经验")
                .description(isSpecialNeeds ? "特殊需求宠物需要经验丰富的饲养者" : "养宠经验水平")
                .score(score * 10)
                .weight(WEIGHT_EXPERIENCE)
                .isMatched(isMatched)
                .build();
    }

    private PetMatchingScore.MatchingFactor calculateChildrenFactor(Pet pet, AdopterProfile adopter) {
        boolean hasChildren = Boolean.TRUE.equals(adopter.getHasChildren());
        Personality personality = pet.getPersonality();

        int score;
        String description;

        if (!hasChildren) {
            score = 10;
            description = "无小孩，适合所有性格的宠物";
        } else {
            score = switch (personality) {
                case FRIENDLY, CALM, PLAYFUL -> 9;
                case ENERGETIC -> 7;
                case SHY -> 4;
            };
            description = "有小孩，宠物性格是否适合家庭环境";
        }

        boolean isMatched = score >= 5;

        return PetMatchingScore.MatchingFactor.builder()
                .name("是否有小孩")
                .description(description)
                .score(score * 10)
                .weight(WEIGHT_CHILDREN)
                .isMatched(isMatched)
                .build();
    }

    private PetMatchingScore.MatchingFactor calculateOtherPetsFactor(Pet pet, AdopterProfile adopter) {
        boolean hasOtherPets = Boolean.TRUE.equals(adopter.getHasOtherPets());
        Personality personality = pet.getPersonality();

        int score;
        String description;

        if (!hasOtherPets) {
            score = 10;
            description = "无其他宠物，无兼容性问题";
        } else {
            score = switch (personality) {
                case FRIENDLY, CALM -> 8;
                case PLAYFUL, ENERGETIC -> 6;
                case SHY -> 4;
            };
            description = "有其他宠物，宠物性格是否容易相处";
        }

        boolean isMatched = score >= 5;

        return PetMatchingScore.MatchingFactor.builder()
                .name("是否有其他宠物")
                .description(description)
                .score(score * 10)
                .weight(WEIGHT_OTHER_PETS)
                .isMatched(isMatched)
                .build();
    }

    private PetMatchingScore.MatchingFactor calculateScheduleFactor(Pet pet, AdopterProfile adopter) {
        String dailySchedule = adopter.getDailySchedule();
        Species species = pet.getSpecies();

        int score;
        String description;

        if (dailySchedule == null || dailySchedule.isEmpty()) {
            score = 5;
            description = "作息时间未提供";
        } else {
            String scheduleLower = dailySchedule.toLowerCase();
            boolean isHomeOften = scheduleLower.contains("在家") ||
                    scheduleLower.contains("自由") ||
                    scheduleLower.contains("弹性") ||
                    scheduleLower.contains("退休");

            boolean needsAttention = species == Species.DOG ||
                    pet.getPersonality() == Personality.ENERGETIC ||
                    pet.getPersonality() == Personality.PLAYFUL;

            if (needsAttention) {
                score = isHomeOften ? 9 : 5;
                description = isHomeOften ? "作息时间灵活，能给予宠物足够关注" : "宠物需要较多关注，建议作息更灵活";
            } else {
                score = isHomeOften ? 8 : 7;
                description = "宠物相对独立，作息时间影响较小";
            }
        }

        boolean isMatched = score >= 5;

        return PetMatchingScore.MatchingFactor.builder()
                .name("作息时间")
                .description(description)
                .score(score * 10)
                .weight(WEIGHT_SCHEDULE)
                .isMatched(isMatched)
                .build();
    }

    private PetMatchingScore.MatchingFactor calculatePetNeedsFactor(Pet pet, AdopterProfile adopter) {
        int score = 10;
        List<String> notes = new ArrayList<>();

        if (!Boolean.TRUE.equals(pet.getIsNeutered()) && !Boolean.TRUE.equals(pet.getIsVaccinated())) {
            score -= 2;
            notes.add("宠物未绝育且未打全疫苗，需要额外注意");
        }

        if (pet.getHealthStatus() == HealthStatus.RECOVERING) {
            score -= 1;
            notes.add("宠物正在康复中，需要更多照顾");
        }

        if (pet.getAgeMonths() != null && pet.getAgeMonths() < 6) {
            score -= 1;
            notes.add("幼宠需要更多时间和精力照顾");
        }

        if (pet.getAgeMonths() != null && pet.getAgeMonths() > 96) {
            score -= 1;
            notes.add("老年宠物可能需要特殊照顾");
        }

        String description = notes.isEmpty() ? "宠物状态良好，适合大多数领养者" : String.join("；", notes);
        boolean isMatched = score >= 5;

        return PetMatchingScore.MatchingFactor.builder()
                .name("宠物特殊需求")
                .description(description)
                .score(score * 10)
                .weight(WEIGHT_PET_NEEDS)
                .isMatched(isMatched)
                .build();
    }

    @Override
    public List<MatchingResultDTO> getMatchingPetsForAdopter(Long adopterId, int limit) {
        AdopterProfile adopter = adopterProfileMapper.selectById(adopterId);
        if (adopter == null) {
            return new ArrayList<>();
        }
        return getMatchingPetsForAdopter(adopter, limit);
    }

    @Override
    public List<MatchingResultDTO> getMatchingPetsForAdopter(AdopterProfile adopter, int limit) {
        LambdaQueryWrapper<Pet> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Pet::getStatus, PetStatus.AVAILABLE)
                .orderByDesc(Pet::getCreatedAt);

        List<Pet> availablePets = petMapper.selectList(wrapper);

        List<MatchingResultDTO> results = availablePets.stream()
                .map(pet -> {
                    PetMatchingScore score = calculateMatchScore(pet, adopter);
                    PetResponseDTO petResponse = petMapStructMapper.toResponse(pet);

                    return MatchingResultDTO.builder()
                            .matchingId(score.getId())
                            .pet(petResponse)
                            .score(score.getScore())
                            .factors(score.getFactors())
                            .level(MatchingResultDTO.determineLevel(score.getScore()))
                            .build();
                })
                .sorted(Comparator.comparingInt(MatchingResultDTO::getScore).reversed())
                .limit(limit)
                .collect(Collectors.toList());

        log.info("为领养人 {} 找到 {} 个匹配宠物", adopter.getName(), results.size());

        return results;
    }
}
