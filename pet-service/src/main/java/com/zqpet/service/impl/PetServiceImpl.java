package com.zqpet.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.zqpet.common.exception.BusinessException;
import com.zqpet.common.exception.ErrorCode;
import com.zqpet.entity.dto.PetCreateDTO;
import com.zqpet.entity.dto.PetQueryDTO;
import com.zqpet.entity.dto.PetResponseDTO;
import com.zqpet.entity.dto.PetUpdateDTO;
import com.zqpet.entity.entity.Pet;
import com.zqpet.entity.entity.Shelter;
import com.zqpet.entity.enums.PetStatus;
import com.zqpet.entity.mapper.PetMapStructMapper;
import com.zqpet.mapper.PetMapper;
import com.zqpet.mapper.ShelterMapper;
import com.zqpet.service.PetService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PetServiceImpl implements PetService {

    private final PetMapper petMapper;
    private final ShelterMapper shelterMapper;
    private final PetMapStructMapper petMapStructMapper;

    private final Cache<Long, Shelter> shelterCache = Caffeine.newBuilder()
            .maximumSize(1000)
            .expireAfterWrite(30, TimeUnit.MINUTES)
            .build();

    @Override
    @Transactional
    public PetResponseDTO createPet(PetCreateDTO dto) {
        Shelter shelter = shelterMapper.selectById(dto.getShelterId());
        if (shelter == null) {
            throw new BusinessException(ErrorCode.SHELTER_NOT_FOUND);
        }

        Pet pet = petMapStructMapper.toEntity(dto);
        pet.setStatus(PetStatus.AVAILABLE);
        petMapper.insert(pet);

        log.info("创建宠物成功: {} - {}", pet.getId(), pet.getName());

        return toResponseWithShelter(pet, shelter);
    }

    @Override
    @Transactional
    @CacheEvict(value = "petDetail", key = "#petId")
    public PetResponseDTO updatePet(Long petId, PetUpdateDTO dto) {
        Pet existingPet = petMapper.selectById(petId);
        if (existingPet == null) {
            throw new BusinessException(ErrorCode.PET_NOT_FOUND);
        }

        petMapStructMapper.updateEntityFromDto(dto, existingPet);
        petMapper.updateById(existingPet);

        log.info("更新宠物成功: {}", petId);

        return getPetById(petId);
    }

    @Override
    @Cacheable(value = "petDetail", key = "#petId", unless = "#result == null")
    public PetResponseDTO getPetById(Long petId) {
        Pet pet = petMapper.selectById(petId);
        if (pet == null) {
            throw new BusinessException(ErrorCode.PET_NOT_FOUND);
        }

        Shelter shelter = shelterCache.get(pet.getShelterId(), id -> shelterMapper.selectById(id));

        return toResponseWithShelter(pet, shelter);
    }

    @Override
    public Pet getPetEntityById(Long petId) {
        Pet pet = petMapper.selectById(petId);
        if (pet == null) {
            throw new BusinessException(ErrorCode.PET_NOT_FOUND);
        }
        return pet;
    }

    @Override
    public Page<PetResponseDTO> queryPets(PetQueryDTO query) {
        Page<Pet> page = new Page<>(query.getCurrent(), query.getSize());

        LambdaQueryWrapper<Pet> wrapper = new LambdaQueryWrapper<>();

        if (StringUtils.hasText(query.getKeyword())) {
            wrapper.and(w -> w
                    .like(Pet::getName, query.getKeyword())
                    .or().like(Pet::getBreed, query.getKeyword())
            );
        }

        if (query.getSpeciesList() != null && !query.getSpeciesList().isEmpty()) {
            wrapper.in(Pet::getSpecies, query.getSpeciesList());
        }

        if (StringUtils.hasText(query.getBreed())) {
            wrapper.like(Pet::getBreed, query.getBreed());
        }

        if (query.getGenderList() != null && !query.getGenderList().isEmpty()) {
            wrapper.in(Pet::getGender, query.getGenderList());
        }

        if (query.getMinAgeMonths() != null) {
            wrapper.ge(Pet::getAgeMonths, query.getMinAgeMonths());
        }

        if (query.getMaxAgeMonths() != null) {
            wrapper.le(Pet::getAgeMonths, query.getMaxAgeMonths());
        }

        if (query.getIsNeutered() != null) {
            wrapper.eq(Pet::getIsNeutered, query.getIsNeutered());
        }

        if (query.getIsVaccinated() != null) {
            wrapper.eq(Pet::getIsVaccinated, query.getIsVaccinated());
        }

        if (query.getHealthStatusList() != null && !query.getHealthStatusList().isEmpty()) {
            wrapper.in(Pet::getHealthStatus, query.getHealthStatusList());
        }

        if (query.getPersonalityList() != null && !query.getPersonalityList().isEmpty()) {
            wrapper.in(Pet::getPersonality, query.getPersonalityList());
        }

        if (query.getStatusList() != null && !query.getStatusList().isEmpty()) {
            wrapper.in(Pet::getStatus, query.getStatusList());
        }

        if (query.getShelterId() != null) {
            wrapper.eq(Pet::getShelterId, query.getShelterId());
        }

        if ("asc".equalsIgnoreCase(query.getSortOrder())) {
            wrapper.orderByAsc(StringUtils.hasText(query.getSortBy()) ?
                    getSortField(query.getSortBy()) : Pet::getCreatedAt);
        } else {
            wrapper.orderByDesc(StringUtils.hasText(query.getSortBy()) ?
                    getSortField(query.getSortBy()) : Pet::getCreatedAt);
        }

        Page<Pet> petPage = petMapper.selectPage(page, wrapper);

        List<PetResponseDTO> records = petPage.getRecords().stream()
                .map(pet -> {
                    Shelter shelter = shelterCache.get(pet.getShelterId(), id -> shelterMapper.selectById(id));
                    return toResponseWithShelter(pet, shelter);
                })
                .collect(Collectors.toList());

        Page<PetResponseDTO> resultPage = new Page<>(petPage.getCurrent(), petPage.getSize(), petPage.getTotal());
        resultPage.setRecords(records);

        return resultPage;
    }

    @Override
    public List<PetResponseDTO> getRecommendedPets(int limit) {
        LambdaQueryWrapper<Pet> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Pet::getStatus, PetStatus.AVAILABLE)
                .orderByDesc(Pet::getCreatedAt)
                .last("LIMIT " + limit);

        List<Pet> pets = petMapper.selectList(wrapper);

        return pets.stream()
                .map(pet -> {
                    Shelter shelter = shelterCache.get(pet.getShelterId(), id -> shelterMapper.selectById(id));
                    return toResponseWithShelter(pet, shelter);
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    @CacheEvict(value = "petDetail", key = "#petId")
    public boolean updatePetStatus(Long petId, PetStatus status) {
        Pet pet = petMapper.selectById(petId);
        if (pet == null) {
            throw new BusinessException(ErrorCode.PET_NOT_FOUND);
        }

        pet.setStatus(status);
        int updated = petMapper.updateById(pet);

        log.info("更新宠物状态: {} -> {}", petId, status);

        return updated > 0;
    }

    @Override
    public List<Pet> getPetsByShelterId(Long shelterId) {
        LambdaQueryWrapper<Pet> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Pet::getShelterId, shelterId)
                .orderByDesc(Pet::getCreatedAt);

        return petMapper.selectList(wrapper);
    }

    private PetResponseDTO toResponseWithShelter(Pet pet, Shelter shelter) {
        PetResponseDTO response = petMapStructMapper.toResponse(pet);
        if (shelter != null) {
            response.setShelterName(shelter.getName());
        }
        return response;
    }

    private String getSortField(String sortBy) {
        return switch (sortBy.toLowerCase()) {
            case "name" -> "name";
            case "age" -> "age_months";
            case "created" -> "created_at";
            default -> "created_at";
        };
    }
}
