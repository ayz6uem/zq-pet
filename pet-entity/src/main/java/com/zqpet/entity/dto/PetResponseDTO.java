package com.zqpet.entity.dto;

import com.zqpet.entity.enums.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "宠物响应")
public class PetResponseDTO {

    @Schema(description = "宠物ID")
    private Long id;

    @Schema(description = "宠物名称")
    private String name;

    @Schema(description = "物种")
    private Species species;

    @Schema(description = "品种")
    private String breed;

    @Schema(description = "性别")
    private Gender gender;

    @Schema(description = "年龄（月）")
    private Integer ageMonths;

    @Schema(description = "年龄描述")
    private String ageDescription;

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

    @Schema(description = "主图URL")
    private String mainImage;

    @Schema(description = "描述")
    private String description;

    @Schema(description = "救助故事")
    private String rescueStory;

    @Schema(description = "领养状态")
    private PetStatus status;

    @Schema(description = "救助站ID")
    private Long shelterId;

    @Schema(description = "救助站名称")
    private String shelterName;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
