package com.zqpet.entity.dto;

import com.zqpet.entity.enums.ShelterStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "救助站响应")
public class ShelterResponseDTO {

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

    @Schema(description = "图片URL列表")
    private List<String> images;

    @Schema(description = "纬度")
    private BigDecimal latitude;

    @Schema(description = "经度")
    private BigDecimal longitude;

    @Schema(description = "状态")
    private ShelterStatus status;

    @Schema(description = "状态描述")
    private String statusDesc;

    @Schema(description = "可领养宠物数量")
    private Long availablePetsCount;

    @Schema(description = "距离（公里，按当前位置计算）")
    private BigDecimal distance;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
