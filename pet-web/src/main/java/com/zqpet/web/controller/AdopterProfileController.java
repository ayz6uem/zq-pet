package com.zqpet.web.controller;

import com.zqpet.common.response.Result;
import com.zqpet.entity.dto.AdopterProfileCreateDTO;
import com.zqpet.entity.dto.AdopterProfileResponseDTO;
import com.zqpet.service.AdopterProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "领养人资料", description = "领养人认证和资料管理 API")
@RestController
@RequestMapping("/api/adopter")
@RequiredArgsConstructor
public class AdopterProfileController {

    private final AdopterProfileService adopterProfileService;

    @Operation(summary = "提交领养人认证")
    @PostMapping("/profile")
    public Result<AdopterProfileResponseDTO> createProfile(
            @Valid @RequestBody AdopterProfileCreateDTO dto) {
        AdopterProfileResponseDTO profile = adopterProfileService.createProfile(dto);
        return Result.success("提交成功，等待审核", profile);
    }

    @Operation(summary = "获取我的领养人资料")
    @GetMapping("/profile")
    public Result<AdopterProfileResponseDTO> getMyProfile(
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        AdopterProfileResponseDTO profile = adopterProfileService.getProfileByUserId(userId);
        if (profile == null) {
            return Result.success(null);
        }
        return Result.success(profile);
    }

    @Operation(summary = "审核领养人资料（管理端）")
    @PutMapping("/profile/{id}/verify")
    public Result<AdopterProfileResponseDTO> verifyProfile(
            @Parameter(description = "资料ID") @PathVariable Long id,
            @Parameter(description = "是否通过") @RequestParam Boolean passed,
            @Parameter(description = "审核备注") @RequestParam(required = false) String comment) {
        AdopterProfileResponseDTO profile = adopterProfileService.verifyProfile(id, passed, comment);
        return Result.success(passed ? "审核通过" : "审核拒绝", profile);
    }

    @Operation(summary = "检查领养人是否已认证")
    @GetMapping("/profile/verify-status")
    public Result<Boolean> checkVerifiedStatus(
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        boolean isVerified = adopterProfileService.isAdopterVerified(userId);
        return Result.success(isVerified);
    }
}
