package com.zqpet.entity.entity;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("t_pet_matching_score")
@Schema(description = "宠物匹配度评分实体")
public class PetMatchingScore implements Serializable {

    @TableId(type = IdType.AUTO)
    @Schema(description = "匹配记录ID")
    private Long id;

    @Schema(description = "宠物ID")
    private Long petId;

    @Schema(description = "领养人资料ID")
    private Long adopterId;

    @Schema(description = "匹配度评分（0-100）")
    private Integer score;

    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    @Schema(description = "匹配因素明细（JSON）")
    private List<MatchingFactor> factors;

    @TableField(fill = FieldFill.INSERT)
    @Schema(description = "计算时间")
    private LocalDateTime calculatedAt;

    @TableLogic
    @Schema(description = "是否删除")
    private Boolean deleted;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "匹配因素明细")
    public static class MatchingFactor implements Serializable {

        @Schema(description = "因素名称")
        private String name;

        @Schema(description = "因素描述")
        private String description;

        @Schema(description = "该因素得分")
        private Integer score;

        @Schema(description = "该因素权重")
        private Integer weight;

        @Schema(description = "是否匹配")
        private Boolean isMatched;
    }
}
