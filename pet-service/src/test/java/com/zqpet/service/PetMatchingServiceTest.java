package com.zqpet.service;

import com.zqpet.entity.entity.AdopterProfile;
import com.zqpet.entity.entity.Pet;
import com.zqpet.entity.entity.PetMatchingScore;
import com.zqpet.entity.enums.*;
import com.zqpet.mapper.AdopterProfileMapper;
import com.zqpet.mapper.PetMapper;
import com.zqpet.mapper.PetMatchingScoreMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("宠物匹配服务测试")
class PetMatchingServiceTest {

    @Mock
    private PetMapper petMapper;

    @Mock
    private AdopterProfileMapper adopterProfileMapper;

    @Mock
    private PetMatchingScoreMapper matchingScoreMapper;

    @InjectMocks
    private PetMatchingServiceImpl petMatchingService;

    private AdopterProfile verifiedAdopter;
    private AdopterProfile pendingAdopter;
    private Pet availablePet;
    private Pet specialNeedsPet;

    @BeforeEach
    void setUp() {
        verifiedAdopter = AdopterProfile.builder()
                .id(1L)
                .userId(1L)
                .name("张三")
                .phone("13800138000")
                .email("zhangsan@test.com")
                .idCard("110101199001011234")
                .address("北京市朝阳区")
                .housingType(HousingType.APARTMENT)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.BEGINNER)
                .status(AdopterProfileStatus.VERIFIED)
                .createdAt(LocalDateTime.now())
                .build();

        pendingAdopter = AdopterProfile.builder()
                .id(2L)
                .userId(2L)
                .name("李四")
                .phone("13800138001")
                .email("lisi@test.com")
                .idCard("110101199001011235")
                .address("北京市海淀区")
                .housingType(HousingType.DORM)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.FIRST_TIME)
                .status(AdopterProfileStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        availablePet = Pet.builder()
                .id(1L)
                .name("小白")
                .species(Species.CAT)
                .breed("橘猫")
                .gender(Gender.MALE)
                .ageMonths(12)
                .weight(4.5)
                .color("橘色")
                .isNeutered(true)
                .isVaccinated(true)
                .healthStatus(HealthStatus.HEALTHY)
                .personality(Personality.FRIENDLY)
                .images("[\"http://test.com/cat1.jpg\"]")
                .description("可爱的橘猫")
                .rescueStory("被救助的流浪猫")
                .status(PetStatus.AVAILABLE)
                .shelterId(1L)
                .createdAt(LocalDateTime.now())
                .build();

        specialNeedsPet = Pet.builder()
                .id(2L)
                .name("小黑")
                .species(Species.DOG)
                .breed("金毛")
                .gender(Gender.MALE)
                .ageMonths(24)
                .weight(25.0)
                .color("金色")
                .isNeutered(true)
                .isVaccinated(true)
                .healthStatus(HealthStatus.RECOVERING)
                .personality(Personality.ENERGETIC)
                .images("[\"http://test.com/dog1.jpg\"]")
                .description("正在康复中")
                .rescueStory("受伤被救助")
                .status(PetStatus.AVAILABLE)
                .shelterId(1L)
                .createdAt(LocalDateTime.now())
                .build();
    }

    @Test
    @DisplayName("测试匹配度计算 - 普通宠物与有经验领养人")
    void testCalculateMatchScore_NormalCase() {
        PetMatchingScore score = petMatchingService.calculateMatchScore(availablePet, verifiedAdopter);

        assertNotNull(score);
        assertEquals(availablePet.getId(), score.getPetId());
        assertEquals(verifiedAdopter.getId(), score.getAdopterId());
        assertNotNull(score.getScore());
        assertTrue(score.getScore() >= 0 && score.getScore() <= 100);

        System.out.println("匹配度分数: " + score.getScore());
        System.out.println("匹配因素: " + score.getFactors());
    }

    @Test
    @DisplayName("测试匹配度计算 - 特殊需求宠物需要更多经验")
    void testCalculateMatchScore_SpecialNeedsPet() {
        PetMatchingScore score1 = petMatchingService.calculateMatchScore(specialNeedsPet, verifiedAdopter);

        AdopterProfile experiencedAdopter = AdopterProfile.builder()
                .id(3L)
                .userId(3L)
                .housingType(HousingType.HOUSE)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.EXPERIENCED)
                .status(AdopterProfileStatus.VERIFIED)
                .build();

        PetMatchingScore score2 = petMatchingService.calculateMatchScore(specialNeedsPet, experiencedAdopter);

        System.out.println("普通领养人匹配度: " + score1.getScore());
        System.out.println("有经验领养人匹配度: " + score2.getScore());

        assertTrue(score2.getScore() >= score1.getScore(),
                "有经验的领养人对特殊需求宠物的匹配度应该更高");
    }

    @Test
    @DisplayName("测试匹配度计算 - 住房类型影响")
    void testCalculateMatchScore_HousingTypeEffect() {
        AdopterProfile houseOwner = AdopterProfile.builder()
                .id(3L)
                .userId(3L)
                .housingType(HousingType.HOUSE)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.BEGINNER)
                .status(AdopterProfileStatus.VERIFIED)
                .build();

        AdopterProfile apartmentOwner = AdopterProfile.builder()
                .id(4L)
                .userId(4L)
                .housingType(HousingType.APARTMENT)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.BEGINNER)
                .status(AdopterProfileStatus.VERIFIED)
                .build();

        AdopterProfile dormOwner = AdopterProfile.builder()
                .id(5L)
                .userId(5L)
                .housingType(HousingType.DORM)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.BEGINNER)
                .status(AdopterProfileStatus.VERIFIED)
                .build();

        PetMatchingScore houseScore = petMatchingService.calculateMatchScore(specialNeedsPet, houseOwner);
        PetMatchingScore apartmentScore = petMatchingService.calculateMatchScore(specialNeedsPet, apartmentOwner);
        PetMatchingScore dormScore = petMatchingService.calculateMatchScore(specialNeedsPet, dormOwner);

        System.out.println("HOUSE 匹配度: " + houseScore.getScore());
        System.out.println("APARTMENT 匹配度: " + apartmentScore.getScore());
        System.out.println("DORM 匹配度: " + dormScore.getScore());

        assertTrue(houseScore.getScore() >= apartmentScore.getScore(),
                "HOUSE 的匹配度应该大于等于 APARTMENT");
        assertTrue(apartmentScore.getScore() >= dormScore.getScore(),
                "APARTMENT 的匹配度应该大于等于 DORM");
    }

    @Test
    @DisplayName("测试匹配度计算 - 有小孩时的性格匹配")
    void testCalculateMatchScore_ChildrenWithFriendlyPet() {
        AdopterProfile withChildren = AdopterProfile.builder()
                .id(3L)
                .userId(3L)
                .housingType(HousingType.APARTMENT)
                .hasOtherPets(false)
                .hasChildren(true)
                .childrenAgeRange("3-6岁")
                .experienceLevel(ExperienceLevel.BEGINNER)
                .status(AdopterProfileStatus.VERIFIED)
                .build();

        AdopterProfile withoutChildren = AdopterProfile.builder()
                .id(4L)
                .userId(4L)
                .housingType(HousingType.APARTMENT)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.BEGINNER)
                .status(AdopterProfileStatus.VERIFIED)
                .build();

        Pet friendlyPet = Pet.builder()
                .id(3L)
                .species(Species.CAT)
                .gender(Gender.FEMALE)
                .ageMonths(12)
                .isNeutered(true)
                .isVaccinated(true)
                .healthStatus(HealthStatus.HEALTHY)
                .personality(Personality.FRIENDLY)
                .status(PetStatus.AVAILABLE)
                .build();

        Pet shyPet = Pet.builder()
                .id(4L)
                .species(Species.CAT)
                .gender(Gender.FEMALE)
                .ageMonths(12)
                .isNeutered(true)
                .isVaccinated(true)
                .healthStatus(HealthStatus.HEALTHY)
                .personality(Personality.SHY)
                .status(PetStatus.AVAILABLE)
                .build();

        PetMatchingScore friendlyWithChildren = petMatchingService.calculateMatchScore(friendlyPet, withChildren);
        PetMatchingScore shyWithChildren = petMatchingService.calculateMatchScore(shyPet, withChildren);
        PetMatchingScore friendlyWithoutChildren = petMatchingService.calculateMatchScore(friendlyPet, withoutChildren);

        System.out.println("友好宠物 + 有小孩: " + friendlyWithChildren.getScore());
        System.out.println("害羞宠物 + 有小孩: " + shyWithChildren.getScore());
        System.out.println("友好宠物 + 无小孩: " + friendlyWithoutChildren.getScore());

        assertTrue(friendlyWithChildren.getScore() >= shyWithChildren.getScore(),
                "对于有小孩的家庭，友好性格的宠物匹配度应该更高");
    }

    @Test
    @DisplayName("测试匹配度分数范围在 0-100 之间")
    void testCalculateMatchScore_ScoreRange() {
        AdopterProfile badMatch = AdopterProfile.builder()
                .id(3L)
                .userId(3L)
                .housingType(HousingType.DORM)
                .hasOtherPets(true)
                .otherPetDescription("已有大型犬")
                .hasChildren(true)
                .experienceLevel(ExperienceLevel.FIRST_TIME)
                .status(AdopterProfileStatus.VERIFIED)
                .build();

        AdopterProfile goodMatch = AdopterProfile.builder()
                .id(4L)
                .userId(4L)
                .housingType(HousingType.HOUSE)
                .hasOtherPets(false)
                .hasChildren(false)
                .experienceLevel(ExperienceLevel.EXPERIENCED)
                .status(AdopterProfileStatus.VERIFIED)
                .build();

        PetMatchingScore badScore = petMatchingService.calculateMatchScore(specialNeedsPet, badMatch);
        PetMatchingScore goodScore = petMatchingService.calculateMatchScore(specialNeedsPet, goodMatch);

        System.out.println("较差匹配分数: " + badScore.getScore());
        System.out.println("较好匹配分数: " + goodScore.getScore());

        assertTrue(badScore.getScore() >= 0 && badScore.getScore() <= 100,
                "匹配度分数应该在 0-100 之间");
        assertTrue(goodScore.getScore() >= 0 && goodScore.getScore() <= 100,
                "匹配度分数应该在 0-100 之间");
        assertTrue(goodScore.getScore() >= badScore.getScore(),
                "较好匹配的分数应该大于等于较差匹配");
    }
}
