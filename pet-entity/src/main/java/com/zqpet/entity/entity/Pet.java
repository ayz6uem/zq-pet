package com.zqpet.entity.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zqpet.entity.enums.*;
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
@TableName("t_pet")
@Schema(description = "宠物实体")
public class Pet implements Serializable {

    @TableId(type = IdType.AUTO)
    @Schema(description = "宠物ID")
    private Long id;

    @Schema(description = "宠物名称")
    private String name;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "物种")
    private Species species;

    @Schema(description = "品种")
    private String breed;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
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

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "健康状态")
    private HealthStatus healthStatus;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "性格")
    private Personality personality;

    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    @Schema(description = "图片URL列表")
    private List<String> images;

    @Schema(description = "描述")
    private String description;

    @Schema(description = "救助故事")
    private String rescueStory;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "领养状态")
    private PetStatus status;

    @Schema(description = "救助站ID")
    private Long shelterId;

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
