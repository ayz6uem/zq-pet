package com.zqpet.web.controller;

import com.zqpet.common.response.Result;
import com.zqpet.entity.dto.ShelterResponseDTO;
import com.zqpet.service.ShelterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@Tag(name = "救助站管理", description = "救助站相关 API")
@RestController
@RequestMapping("/api/shelters")
@RequiredArgsConstructor
public class ShelterController {

    private final ShelterService shelterService;

    @Operation(summary = "获取救助站列表")
    @GetMapping
    public Result<List<ShelterResponseDTO>> getAllShelters() {
        List<ShelterResponseDTO> shelters = shelterService.getAllActiveShelters();
        return Result.success(shelters);
    }

    @Operation(summary = "获取附近救助站（地图模式）")
    @GetMapping("/nearby")
    public Result<List<ShelterResponseDTO>> getNearbyShelters(
            @Parameter(description = "纬度") @RequestParam(required = false) BigDecimal latitude,
            @Parameter(description = "经度") @RequestParam(required = false) BigDecimal longitude,
            @Parameter(description = "搜索半径（公里）") @RequestParam(defaultValue = "50") Double radiusKm) {
        List<ShelterResponseDTO> shelters = shelterService.getSheltersNearby(latitude, longitude, radiusKm);
        return Result.success(shelters);
    }

    @Operation(summary = "获取救助站详情")
    @GetMapping("/{id}")
    public Result<ShelterResponseDTO> getShelterById(
            @Parameter(description = "救助站ID") @PathVariable Long id) {
        ShelterResponseDTO shelter = shelterService.getShelterById(id);
        return Result.success(shelter);
    }
}
