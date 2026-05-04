package com.zqpet.web.controller;

import com.zqpet.common.response.Result;
import com.zqpet.entity.dto.StatisticsDTO;
import com.zqpet.service.StatisticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "数据统计", description = "领养统计相关 API")
@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatisticsController {

    private final StatisticsService statisticsService;

    @Operation(summary = "获取领养统计数据")
    @GetMapping
    public Result<StatisticsDTO> getStatistics(
            @Parameter(description = "救助站ID（可选）") @RequestParam(required = false) Long shelterId) {
        StatisticsDTO statistics;
        if (shelterId != null) {
            statistics = statisticsService.getShelterStatistics(shelterId);
        } else {
            statistics = statisticsService.getOverallStatistics();
        }
        return Result.success(statistics);
    }
}
