package com.zqpet.entity.dto;

import com.zqpet.entity.entity.PetMatchingScore;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "匹配结果响应")
public class MatchingResultDTO {

    @Schema(description = "匹配记录ID")
    private Long matchingId;

    @Schema(description = "宠物信息")
    private PetResponseDTO pet;

    @Schema(description = "匹配度评分（0-100）")
    private Integer score;

    @Schema(description = "匹配因素明细")
    private List<PetMatchingScore.MatchingFactor> factors;

    @Schema(description = "匹配等级：HIGH（80-100）、MEDIUM（50-79）、LOW（0-49）")
    private MatchingLevel level;

    public enum MatchingLevel {
        HIGH, MEDIUM, LOW
    }

    public static MatchingLevel determineLevel(Integer score) {
        if (score == null) {
            return MatchingLevel.LOW;
        }
        if (score >= 80) {
            return MatchingLevel.HIGH;
        } else if (score >= 50) {
            return MatchingLevel.MEDIUM;
        } else {
            return MatchingLevel.LOW;
        }
    }
}
