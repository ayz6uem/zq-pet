package com.zqpet.entity.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zqpet.entity.enums.ApplicationStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("t_adoption_application")
@Schema(description = "领养申请实体")
public class AdoptionApplication implements Serializable {

    @TableId(type = IdType.AUTO)
    @Schema(description = "申请ID")
    private Long id;

    @Schema(description = "宠物ID")
    private Long petId;

    @Schema(description = "领养人资料ID")
    private Long adopterId;

    @Schema(description = "救助站ID")
    private Long shelterId;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "申请状态")
    private ApplicationStatus status;

    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    @Schema(description = "详细申请表单数据（JSON）")
    private Map<String, Object> applicationForm;

    @Schema(description = "审核备注")
    private String reviewComment;

    @Schema(description = "家访日期")
    private LocalDate homeVisitDate;

    @Schema(description = "家访结果")
    private String homeVisitResult;

    @Schema(description = "领养时间")
    private LocalDateTime adoptedAt;

    @TableField(fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @TableLogic
    @Schema(description = "是否删除")
    private Boolean deleted;
}
