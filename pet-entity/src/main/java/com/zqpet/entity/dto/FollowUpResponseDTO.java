package com.zqpet.entity.dto;

import com.zqpet.entity.enums.FollowUpType;
import com.zqpet.entity.enums.PetStatusAfterAdoption;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "回访记录响应")
public class FollowUpResponseDTO {

    @Schema(description = "回访记录ID")
    private Long id;

    @Schema(description = "申请ID")
    private Long applicationId;

    @Schema(description = "回访日期时间")
    private LocalDateTime followUpDate;

    @Schema(description = "回访类型")
    private FollowUpType followUpType;

    @Schema(description = "回访类型描述")
    private String followUpTypeDesc;

    @Schema(description = "宠物状态")
    private PetStatusAfterAdoption petStatus;

    @Schema(description = "宠物状态描述")
    private String petStatusDesc;

    @Schema(description = "备注")
    private String notes;

    @Schema(description = "图片URL列表")
    private List<String> images;

    @Schema(description = "是否计划回访")
    private Boolean isScheduled;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
