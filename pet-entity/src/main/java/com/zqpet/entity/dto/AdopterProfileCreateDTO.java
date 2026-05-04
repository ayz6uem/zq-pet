package com.zqpet.entity.dto;

import com.zqpet.entity.enums.ExperienceLevel;
import com.zqpet.entity.enums.HousingType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "创建领养人资料请求")
public class AdopterProfileCreateDTO {

    @Schema(description = "用户ID")
    private Long userId;

    @NotBlank(message = "姓名不能为空")
    @Schema(description = "姓名", required = true)
    private String name;

    @NotBlank(message = "手机号不能为空")
    @Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式不正确")
    @Schema(description = "手机号", required = true)
    private String phone;

    @Email(message = "邮箱格式不正确")
    @Schema(description = "邮箱")
    private String email;

    @NotBlank(message = "身份证号不能为空")
    @Schema(description = "身份证号", required = true)
    private String idCard;

    @Schema(description = "居住地址")
    private String address;

    @NotNull(message = "住房类型不能为空")
    @Schema(description = "住房类型", required = true)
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

    @NotNull(message = "养宠经验级别不能为空")
    @Schema(description = "养宠经验级别", required = true)
    private ExperienceLevel experienceLevel;

    @Schema(description = "领养动机")
    private String adoptionMotivation;
}
