package com.zqpet.entity.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zqpet.entity.enums.ShelterStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("t_shelter")
@Schema(description = "救助站实体")
public class Shelter implements Serializable {

    @TableId(type = IdType.AUTO)
    @Schema(description = "救助站ID")
    private Long id;

    @Schema(description = "救助站名称")
    private String name;

    @Schema(description = "地址")
    private String address;

    @Schema(description = "联系人姓名")
    private String contactName;

    @Schema(description = "联系电话")
    private String contactPhone;

    @Schema(description = "联系邮箱")
    private String contactEmail;

    @Schema(description = "描述")
    private String description;

    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    @Schema(description = "图片URL列表")
    private List<String> images;

    @Schema(description = "纬度")
    private BigDecimal latitude;

    @Schema(description = "经度")
    private BigDecimal longitude;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "状态")
    private ShelterStatus status;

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
