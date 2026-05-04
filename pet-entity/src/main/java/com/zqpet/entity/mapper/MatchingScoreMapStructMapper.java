package com.zqpet.entity.mapper;

import com.zqpet.entity.dto.MatchingResultDTO;
import com.zqpet.entity.entity.PetMatchingScore;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface MatchingScoreMapStructMapper {

    MatchingScoreMapStructMapper INSTANCE = Mappers.getMapper(MatchingScoreMapStructMapper.class);

    @Mapping(target = "matchingId", source = "id")
    @Mapping(target = "pet", ignore = true)
    @Mapping(target = "level", expression = "java(MatchingResultDTO.determineLevel(score.getScore()))")
    MatchingResultDTO toResponse(PetMatchingScore score);

    List<MatchingResultDTO> toResponseList(List<PetMatchingScore> scores);
}
