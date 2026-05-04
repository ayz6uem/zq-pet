package com.zqpet.entity.dto;

import com.zqpet.entity.enums.FollowUpType;
import com.zqpet.entity.enums.PetStatusAfterAdoption;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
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
@Schema(description = "创建回访记录请求")
public class FollowUpCreateDTO {

    @NotNull(message = "申请ID不能为空")
    @Schema(description = "申请ID", required = true)
    private Long applicationId;

    @Schema(description = "回访日期时间")
    private LocalDateTime followUpDate;

    @NotNull(message = "回访类型不能为空")
    @Schema(description = "回访类型", required = true)
    private FollowUpType followUpType;

    @Schema(description = "宠物状态")
    private PetStatusAfterAdoption petStatus;

    @Schema(description = "备注")
    private String notes;

    @Schema(description = "图片URL列表")
    private List<String> images;
}
