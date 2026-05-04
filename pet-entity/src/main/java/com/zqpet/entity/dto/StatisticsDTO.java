package com.zqpet.entity.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "领养统计数据")
public class StatisticsDTO {

    @Schema(description = "总申请数")
    private Long totalApplications;

    @Schema(description = "领养成功数")
    private Long adoptedCount;

    @Schema(description = "领养成功率")
    private BigDecimal adoptionRate;

    @Schema(description = "平均等待天数（从申请到领养）")
    private BigDecimal averageWaitDays;

    @Schema(description = "各物种领养数量统计")
    private List<SpeciesStatistics> speciesStats;

    @Schema(description = "月度领养趋势（近12个月）")
    private List<MonthlyTrend> monthlyTrends;

    @Schema(description = "当前可领养宠物数")
    private Long availablePets;

    @Schema(description = "当前处理中申请数")
    private Long activeApplications;

    @Schema(description = "回访完成率")
    private BigDecimal followUpCompletionRate;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "物种统计")
    public static class SpeciesStatistics {

        @Schema(description = "物种")
        private String species;

        @Schema(description = "物种描述")
        private String speciesDesc;

        @Schema(description = "领养数量")
        private Long count;

        @Schema(description = "占比")
        private BigDecimal percentage;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "月度趋势")
    public static class MonthlyTrend {

        @Schema(description = "月份")
        private String month;

        @Schema(description = "领养数量")
        private Long count;

        @Schema(description = "申请数量")
        private Long applications;
    }
}
