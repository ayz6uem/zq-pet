package com.zqpet.entity.dto;

import com.zqpet.entity.enums.AdopterProfileStatus;
import com.zqpet.entity.enums.ExperienceLevel;
import com.zqpet.entity.enums.HousingType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "领养人资料响应")
public class AdopterProfileResponseDTO {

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

    @Schema(description = "身份证号（脱敏）")
    private String idCard;

    @Schema(description = "居住地址")
    private String address;

    @Schema(description = "住房类型")
    private HousingType housingType;

    @Schema(description = "住房类型描述")
    private String housingTypeDesc;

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

    @Schema(description = "养宠经验级别")
    private ExperienceLevel experienceLevel;

    @Schema(description = "养宠经验描述")
    private String experienceLevelDesc;

    @Schema(description = "领养动机")
    private String adoptionMotivation;

    @Schema(description = "审核状态")
    private AdopterProfileStatus status;

    @Schema(description = "审核备注")
    private String reviewComment;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
