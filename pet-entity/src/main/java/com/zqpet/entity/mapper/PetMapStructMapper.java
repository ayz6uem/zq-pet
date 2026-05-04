package com.zqpet.entity.mapper;

import com.zqpet.entity.dto.PetCreateDTO;
import com.zqpet.entity.dto.PetResponseDTO;
import com.zqpet.entity.dto.PetUpdateDTO;
import com.zqpet.entity.entity.Pet;
import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface PetMapStructMapper {

    PetMapStructMapper INSTANCE = Mappers.getMapper(PetMapStructMapper.class);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "status", constant = "AVAILABLE")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    Pet toEntity(PetCreateDTO dto);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "shelterId", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    void updateEntityFromDto(PetUpdateDTO dto, @MappingTarget Pet entity);

    @Mapping(target = "ageDescription", expression = "java(getAgeDescription(pet.getAgeMonths()))")
    @Mapping(target = "mainImage", expression = "java(getMainImage(pet.getImages()))")
    PetResponseDTO toResponse(Pet pet);

    List<PetResponseDTO> toResponseList(List<Pet> pets);

    default String getAgeDescription(Integer ageMonths) {
        if (ageMonths == null) {
            return "未知";
        }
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

    default String getMainImage(List<String> images) {
        if (images == null || images.isEmpty()) {
            return null;
        }
        return images.get(0);
    }
}
