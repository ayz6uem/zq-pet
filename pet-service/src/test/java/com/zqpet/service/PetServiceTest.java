package com.zqpet.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zqpet.common.exception.BusinessException;
import com.zqpet.entity.dto.PetCreateDTO;
import com.zqpet.entity.dto.PetQueryDTO;
import com.zqpet.entity.dto.PetResponseDTO;
import com.zqpet.entity.entity.Pet;
import com.zqpet.entity.entity.Shelter;
import com.zqpet.entity.enums.*;
import com.zqpet.mapper.PetMapper;
import com.zqpet.mapper.ShelterMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("宠物服务测试")
class PetServiceTest {

    @Mock
    private PetMapper petMapper;

    @Mock
    private ShelterMapper shelterMapper;

    @Mock
    private CacheManager cacheManager;

    @Mock
    private Cache cache;

    @InjectMocks
    private PetServiceImpl petService;

    private Pet availablePet;
    private Pet adoptedPet;
    private Shelter shelter;

    @BeforeEach
    void setUp() {
        shelter = Shelter.builder()
                .id(1L)
                .name("爱心救助站")
                .address("北京市朝阳区XX路")
                .contactName("王站长")
                .contactPhone("13900139000")
                .status(ShelterStatus.ACTIVE)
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

        adoptedPet = Pet.builder()
                .id(2L)
                .name("小黑")
                .species(Species.DOG)
                .breed("金毛")
                .status(PetStatus.ADOPTED)
                .shelterId(1L)
                .build();
    }

    @Test
    @DisplayName("测试获取宠物详情 - 应该返回正确数据")
    void testGetPetById_Success() {
        Long petId = 1L;

        when(petMapper.selectById(petId)).thenReturn(availablePet);
        when(shelterMapper.selectById(1L)).thenReturn(shelter);

        PetResponseDTO result = petService.getPetById(petId);

        assertNotNull(result);
        assertEquals("小白", result.getName());
        assertEquals(Species.CAT, result.getSpecies());
        assertEquals("橘猫", result.getBreed());
        assertEquals("1岁", result.getAgeDescription());
        assertNotNull(result.getShelter());
        assertEquals("爱心救助站", result.getShelter().getName());

        verify(petMapper).selectById(petId);
    }

    @Test
    @DisplayName("测试获取宠物详情 - 宠物不存在")
    void testGetPetById_NotExists() {
        Long petId = 999L;

        when(petMapper.selectById(petId)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> petService.getPetById(petId));

        assertEquals("宠物不存在", exception.getMessage());
    }

    @Test
    @DisplayName("测试创建宠物")
    void testCreatePet_Success() {
        PetCreateDTO dto = new PetCreateDTO();
        dto.setName("花花");
        dto.setSpecies(Species.CAT);
        dto.setBreed("英短");
        dto.setGender(Gender.FEMALE);
        dto.setAgeMonths(6);
        dto.setWeight(2.5);
        dto.setColor("灰色");
        dto.setIsNeutered(false);
        dto.setIsVaccinated(true);
        dto.setHealthStatus(HealthStatus.HEALTHY);
        dto.setPersonality(Personality.PLAYFUL);
        dto.setDescription("可爱的英短");
        dto.setRescueStory("流浪时被救助");
        dto.setShelterId(1L);

        when(shelterMapper.selectById(1L)).thenReturn(shelter);
        when(petMapper.insert(any())).thenAnswer(invocation -> {
            Pet pet = invocation.getArgument(0);
            pet.setId(3L);
            return 1;
        });

        PetResponseDTO result = petService.createPet(dto);

        assertNotNull(result);
        assertEquals("花花", result.getName());
        assertEquals(Species.CAT, result.getSpecies());
        assertEquals(PetStatus.AVAILABLE, result.getStatus());

        ArgumentCaptor<Pet> captor = ArgumentCaptor.forClass(Pet.class);
        verify(petMapper).insert(captor.capture());
        Pet savedPet = captor.getValue();

        assertEquals("花花", savedPet.getName());
        assertEquals(PetStatus.AVAILABLE, savedPet.getStatus());
        assertEquals(1L, savedPet.getShelterId());
    }

    @Test
    @DisplayName("测试更新宠物状态")
    void testUpdatePetStatus_Success() {
        Long petId = 1L;
        PetStatus newStatus = PetStatus.RESERVED;

        when(petMapper.selectById(petId)).thenReturn(availablePet);
        when(petMapper.updateById(any())).thenReturn(1);

        petService.updatePetStatus(petId, newStatus);

        ArgumentCaptor<Pet> captor = ArgumentCaptor.forClass(Pet.class);
        verify(petMapper).updateById(captor.capture());
        Pet updatedPet = captor.getValue();

        assertEquals(newStatus, updatedPet.getStatus());
    }

    @Test
    @DisplayName("测试更新宠物状态 - 宠物不存在")
    void testUpdatePetStatus_NotExists() {
        Long petId = 999L;

        when(petMapper.selectById(petId)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> petService.updatePetStatus(petId, PetStatus.ADOPTED));

        assertEquals("宠物不存在", exception.getMessage());
    }

    @Test
    @DisplayName("测试查询宠物列表 - 多条件筛选")
    void testQueryPets_WithFilters() {
        PetQueryDTO query = new PetQueryDTO();
        query.setCurrent(1L);
        query.setSize(10L);
        query.setSpecies(Species.CAT);
        query.setIsNeutered(true);
        query.setStatus(PetStatus.AVAILABLE);

        Pet pet1 = Pet.builder()
                .id(1L)
                .name("小白")
                .species(Species.CAT)
                .status(PetStatus.AVAILABLE)
                .shelterId(1L)
                .build();

        Pet pet2 = Pet.builder()
                .id(2L)
                .name("小花")
                .species(Species.CAT)
                .status(PetStatus.AVAILABLE)
                .shelterId(1L)
                .build();

        Page<Pet> petPage = new Page<>(1, 10);
        petPage.setRecords(List.of(pet1, pet2));
        petPage.setTotal(2);

        when(petMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(petPage);
        when(shelterMapper.selectById(1L)).thenReturn(shelter);

        Page<PetResponseDTO> result = petService.queryPets(query);

        assertNotNull(result);
        assertEquals(2, result.getTotal());
        assertEquals(2, result.getRecords().size());
    }

    @Test
    @DisplayName("测试获取推荐宠物")
    void testGetRecommendedPets() {
        int limit = 5;

        Pet pet1 = Pet.builder()
                .id(1L)
                .name("小白")
                .species(Species.CAT)
                .status(PetStatus.AVAILABLE)
                .shelterId(1L)
                .build();

        Pet pet2 = Pet.builder()
                .id(2L)
                .name("小黑")
                .species(Species.DOG)
                .status(PetStatus.AVAILABLE)
                .shelterId(1L)
                .build();

        when(petMapper.selectList(any(LambdaQueryWrapper.class)))
                .thenReturn(List.of(pet1, pet2));
        when(shelterMapper.selectById(1L)).thenReturn(shelter);

        List<PetResponseDTO> results = petService.getRecommendedPets(limit);

        assertNotNull(results);
        assertEquals(2, results.size());

        verify(petMapper).selectList(any(LambdaQueryWrapper.class));
    }

    @Test
    @DisplayName("测试宠物状态 - 可领养状态检查")
    void testPetStatus_AvailableCheck() {
        assertTrue(PetStatus.AVAILABLE.isAvailableForAdoption());
        assertFalse(PetStatus.ADOPTED.isAvailableForAdoption());
        assertFalse(PetStatus.RESERVED.isAvailableForAdoption());
        assertFalse(PetStatus.IN_TREATMENT.isAvailableForAdoption());
    }

    @Test
    @DisplayName("测试年龄描述转换")
    void testAgeDescription() {
        assertEquals("1个月", getAgeDescription(1));
        assertEquals("6个月", getAgeDescription(6));
        assertEquals("1岁", getAgeDescription(12));
        assertEquals("1岁3个月", getAgeDescription(15));
        assertEquals("2岁", getAgeDescription(24));
        assertEquals("2岁6个月", getAgeDescription(30));
    }

    private String getAgeDescription(int ageMonths) {
        if (ageMonths < 12) {
            return ageMonths + "个月";
        }
        int years = ageMonths / 12;
        int months = ageMonths % 12;
        if (months == 0) {
            return years + "岁";
        }
        return years + "岁" + months + "个月";
    }
}
