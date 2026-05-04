package com.zqpet.entity.mapper;

import com.zqpet.entity.dto.ApplicationCreateDTO;
import com.zqpet.entity.dto.ApplicationResponseDTO;
import com.zqpet.entity.entity.AdoptionApplication;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface AdoptionApplicationMapStructMapper {

    AdoptionApplicationMapStructMapper INSTANCE = Mappers.getMapper(AdoptionApplicationMapStructMapper.class);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "adopterId", ignore = true)
    @Mapping(target = "shelterId", ignore = true)
    @Mapping(target = "status", constant = "SUBMITTED")
    @Mapping(target = "reviewComment", ignore = true)
    @Mapping(target = "homeVisitDate", ignore = true)
    @Mapping(target = "homeVisitResult", ignore = true)
    @Mapping(target = "adoptedAt", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    AdoptionApplication toEntity(ApplicationCreateDTO dto);

    @Mapping(target = "statusDesc", expression = "java(application.getStatus() != null ? application.getStatus().getDesc() : null)")
    @Mapping(target = "statusDisplayMessage", expression = "java(application.getStatus() != null ? application.getStatus().getDisplayMessage() : null)")
    ApplicationResponseDTO toResponse(AdoptionApplication application);

    List<ApplicationResponseDTO> toResponseList(List<AdoptionApplication> applications);
}
