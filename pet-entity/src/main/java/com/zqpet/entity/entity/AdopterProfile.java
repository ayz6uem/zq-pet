package com.zqpet.entity.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zqpet.entity.enums.AdopterProfileStatus;
import com.zqpet.entity.enums.ExperienceLevel;
import com.zqpet.entity.enums.HousingType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("t_adopter_profile")
@Schema(description = "领养人资料实体")
public class AdopterProfile implements Serializable {

    @TableId(type = IdType.AUTO)
    @Schema(description = "资料ID")
    private Long id;

    @Schema(description = "用户ID")
    private Long userId;

    @Schema(description = "姓名")
    private String name;

    @Schema(description = "手机号")
    private String phone;

    @Schema(description = "邮箱")
    private String email;

    @Schema(description = "身份证号")
    private String idCard;

    @Schema(description = "居住地址")
    private String address;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "住房类型")
    private HousingType housingType;

    @Schema(description = "是否有其他宠物")
    private Boolean hasOtherPets;

    @Schema(description = "其他宠物描述")
    private String otherPetDescription;

    @Schema(description = "是否有小孩")
    private Boolean hasChildren;

    @Schema(description = "孩子年龄范围")
    private String childrenAgeRange;

    @Schema(description = "作息时间描述")
    private String dailySchedule;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "养宠经验级别")
    private ExperienceLevel experienceLevel;

    @Schema(description = "领养动机")
    private String adoptionMotivation;

    @TableField(typeHandler = org.apache.ibatis.type.EnumTypeHandler.class)
    @Schema(description = "审核状态")
    private AdopterProfileStatus status;

    @Schema(description = "审核备注")
    private String reviewComment;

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
