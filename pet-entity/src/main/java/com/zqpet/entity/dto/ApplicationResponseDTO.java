package com.zqpet.entity.dto;

import com.zqpet.entity.enums.ApplicationStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "领养申请响应")
public class ApplicationResponseDTO {

    @Schema(description = "申请ID")
    private Long id;

    @Schema(description = "宠物ID")
    private Long petId;

    @Schema(description = "宠物名称")
    private String petName;

    @Schema(description = "宠物主图")
    private String petMainImage;

    @Schema(description = "领养人资料ID")
    private Long adopterId;

    @Schema(description = "领养人姓名")
    private String adopterName;

    @Schema(description = "领养人手机号")
    private String adopterPhone;

    @Schema(description = "救助站ID")
    private Long shelterId;

    @Schema(description = "救助站名称")
    private String shelterName;

    @Schema(description = "申请状态")
    private ApplicationStatus status;

    @Schema(description = "申请状态描述")
    private String statusDesc;

    @Schema(description = "申请状态显示信息")
    private String statusDisplayMessage;

    @Schema(description = "详细申请表单数据")
    private Map<String, Object> applicationForm;

    @Schema(description = "审核备注")
    private String reviewComment;

    @Schema(description = "家访日期")
    private LocalDate homeVisitDate;

    @Schema(description = "家访结果")
    private String homeVisitResult;

    @Schema(description = "领养时间")
    private LocalDateTime adoptedAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
