package com.zqpet.entity.mapper;

import com.zqpet.entity.dto.FollowUpCreateDTO;
import com.zqpet.entity.dto.FollowUpResponseDTO;
import com.zqpet.entity.entity.AdoptionFollowUp;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface AdoptionFollowUpMapStructMapper {

    AdoptionFollowUpMapStructMapper INSTANCE = Mappers.getMapper(AdoptionFollowUpMapStructMapper.class);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "isScheduled", constant = "false")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    AdoptionFollowUp toEntity(FollowUpCreateDTO dto);

    @Mapping(target = "followUpTypeDesc", expression = "java(followUp.getFollowUpType() != null ? followUp.getFollowUpType().getDesc() : null)")
    @Mapping(target = "petStatusDesc", expression = "java(followUp.getPetStatus() != null ? followUp.getPetStatus().getDesc() : null)")
    FollowUpResponseDTO toResponse(AdoptionFollowUp followUp);

    List<FollowUpResponseDTO> toResponseList(List<AdoptionFollowUp> followUps);
}
