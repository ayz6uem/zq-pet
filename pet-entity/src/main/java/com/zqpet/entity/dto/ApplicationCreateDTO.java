package com.zqpet.entity.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "创建领养申请请求")
public class ApplicationCreateDTO {

    @NotNull(message = "宠物ID不能为空")
    @Schema(description = "宠物ID", required = true)
    private Long petId;

    @Schema(description = "详细申请表单数据")
    private Map<String, Object> applicationForm;
}
