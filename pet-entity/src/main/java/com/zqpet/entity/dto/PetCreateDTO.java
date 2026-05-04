package com.zqpet.entity.dto;

import com.zqpet.entity.enums.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "创建宠物请求")
public class PetCreateDTO {

    @NotBlank(message = "宠物名称不能为空")
    @Schema(description = "宠物名称", required = true)
    private String name;

    @NotNull(message = "物种不能为空")
    @Schema(description = "物种", required = true)
    private Species species;

    @Schema(description = "品种")
    private String breed;

    @Schema(description = "性别")
    private Gender gender;

    @Schema(description = "年龄（月）")
    private Integer ageMonths;

    @Schema(description = "体重（kg）")
    private BigDecimal weight;

    @Schema(description = "颜色")
    private String color;

    @Schema(description = "是否已绝育")
    private Boolean isNeutered;

    @Schema(description = "是否已打疫苗")
    private Boolean isVaccinated;

    @Schema(description = "健康状态")
    private HealthStatus healthStatus;

    @Schema(description = "性格")
    private Personality personality;

    @Schema(description = "图片URL列表")
    private List<String> images;

    @Schema(description = "描述")
    private String description;

    @Schema(description = "救助故事")
    private String rescueStory;

    @NotNull(message = "救助站ID不能为空")
    @Schema(description = "救助站ID", required = true)
    private Long shelterId;
}
