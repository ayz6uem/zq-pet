package com.zqpet.entity.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zqpet.entity.enums.FollowUpType;
import com.zqpet.entity.enums.PetStatusAfterAdoption;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("t_adoption_follow_up")
@Schema(description = "回访记录实体")
public class AdoptionFollowUp implements Serializable {

    @TableId(type = IdType.AUTO)
    @Schema(description = "回访记录ID")
    private Long id;

    @Schema(description = "申请ID")
    private Long applicationId;

    @Schema(description = "回访日期时间")
    private LocalDateTime followUpDate;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "回访类型")
    private FollowUpType followUpType;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "宠物状态")
    private PetStatusAfterAdoption petStatus;

    @Schema(description = "备注")
    private String notes;

    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    @Schema(description = "图片URL列表")
    private List<String> images;

    @Schema(description = "是否计划回访")
    private Boolean isScheduled;

    @TableField(fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableLogic
    @Schema(description = "是否删除")
    private Boolean deleted;
}
