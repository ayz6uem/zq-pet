package com.zqpet.entity.mapper;

import com.zqpet.entity.dto.ShelterResponseDTO;
import com.zqpet.entity.entity.Shelter;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ShelterMapStructMapper {

    ShelterMapStructMapper INSTANCE = Mappers.getMapper(ShelterMapStructMapper.class);

    @Mapping(target = "statusDesc", expression = "java(shelter.getStatus() != null ? shelter.getStatus().getDesc() : null)")
    @Mapping(target = "availablePetsCount", ignore = true)
    @Mapping(target = "distance", ignore = true)
    ShelterResponseDTO toResponse(Shelter shelter);

    List<ShelterResponseDTO> toResponseList(List<Shelter> shelters);
}
