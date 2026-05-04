package com.zqpet.entity.mapper;

import com.zqpet.entity.dto.AdopterProfileCreateDTO;
import com.zqpet.entity.dto.AdopterProfileResponseDTO;
import com.zqpet.entity.entity.AdopterProfile;
import com.zqpet.entity.enums.AdopterProfileStatus;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface AdopterProfileMapStructMapper {

    AdopterProfileMapStructMapper INSTANCE = Mappers.getMapper(AdopterProfileMapStructMapper.class);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "status", constant = "PENDING")
    @Mapping(target = "reviewComment", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    AdopterProfile toEntity(AdopterProfileCreateDTO dto);

    @Mapping(target = "idCard", expression = "java(maskIdCard(profile.getIdCard()))")
    @Mapping(target = "housingTypeDesc", expression = "java(profile.getHousingType() != null ? profile.getHousingType().getDesc() : null)")
    @Mapping(target = "experienceLevelDesc", expression = "java(profile.getExperienceLevel() != null ? profile.getExperienceLevel().getDesc() : null)")
    AdopterProfileResponseDTO toResponse(AdopterProfile profile);

    default String maskIdCard(String idCard) {
        if (idCard == null || idCard.length() < 8) {
            return idCard;
        }
        return idCard.substring(0, 6) + "********" + idCard.substring(idCard.length() - 4);
    }
}
