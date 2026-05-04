package com.zqpet.entity.dto;

import com.zqpet.entity.enums.*;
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
@Schema(description = "宠物查询条件")
public class PetQueryDTO {

    @Schema(description = "关键词搜索（名称/品种）")
    private String keyword;

    @Schema(description = "物种列表")
    private List<Species> speciesList;

    @Schema(description = "品种")
    private String breed;

    @Schema(description = "性别列表")
    private List<Gender> genderList;

    @Schema(description = "最小年龄（月）")
    private Integer minAgeMonths;

    @Schema(description = "最大年龄（月）")
    private Integer maxAgeMonths;

    @Schema(description = "是否已绝育")
    private Boolean isNeutered;

    @Schema(description = "是否已打疫苗")
    private Boolean isVaccinated;

    @Schema(description = "健康状态列表")
    private List<HealthStatus> healthStatusList;

    @Schema(description = "性格列表")
    private List<Personality> personalityList;

    @Schema(description = "领养状态列表")
    private List<PetStatus> statusList;

    @Schema(description = "救助站ID")
    private Long shelterId;

    @Schema(description = "页码", defaultValue = "1")
    private Long current = 1L;

    @Schema(description = "每页大小", defaultValue = "10")
    private Long size = 10L;

    @Schema(description = "排序字段")
    private String sortBy;

    @Schema(description = "排序方向：asc/desc")
    private String sortOrder;
}
