package com.zqpet.web.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zqpet.common.response.PageResult;
import com.zqpet.common.response.Result;
import com.zqpet.entity.dto.*;
import com.zqpet.service.AdoptionApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Tag(name = "领养申请", description = "领养申请相关 API")
@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class AdoptionApplicationController {

    private final AdoptionApplicationService applicationService;

    @Operation(summary = "提交领养申请")
    @PostMapping
    public Result<ApplicationResponseDTO> submitApplication(
            @Parameter(description = "用户ID") @RequestParam Long userId,
            @Valid @RequestBody ApplicationCreateDTO dto) {
        ApplicationResponseDTO application = applicationService.submitApplication(userId, dto);
        return Result.success("申请提交成功", application);
    }

    @Operation(summary = "获取我的申请记录")
    @GetMapping("/mine")
    public Result<PageResult<ApplicationResponseDTO>> getMyApplications(
            @Parameter(description = "用户ID") @RequestParam Long userId,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Long current,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Long size) {
        Page<ApplicationResponseDTO> page = applicationService.getMyApplications(userId, current, size);

        PageResult<ApplicationResponseDTO> result = PageResult.of(
                page.getRecords(),
                page.getTotal(),
                page.getCurrent(),
                page.getSize()
        );

        return Result.success(result);
    }

    @Operation(summary = "获取申请详情")
    @GetMapping("/{id}")
    public Result<ApplicationResponseDTO> getApplicationById(
            @Parameter(description = "申请ID") @PathVariable Long id) {
        ApplicationResponseDTO application = applicationService.getApplicationById(id);
        return Result.success(application);
    }

    @Operation(summary = "获取申请进度详情（时间线形式）")
    @GetMapping("/{id}/progress")
    public Result<ApplicationProgressDTO> getApplicationProgress(
            @Parameter(description = "申请ID") @PathVariable Long id) {
        ApplicationProgressDTO progress = applicationService.getApplicationProgress(id);
        return Result.success(progress);
    }

    @Operation(summary = "审核申请（管理端）")
    @PutMapping("/{id}/review")
    public Result<ApplicationResponseDTO> reviewApplication(
            @Parameter(description = "申请ID") @PathVariable Long id,
            @Parameter(description = "审核备注") @RequestParam(required = false) String comment,
            @Parameter(description = "是否通过") @RequestParam Boolean passed) {
        ApplicationResponseDTO application = applicationService.reviewApplication(id, comment, passed);
        return Result.success(passed ? "审核通过" : "审核拒绝", application);
    }

    @Operation(summary = "安排家访（管理端）")
    @PutMapping("/{id}/schedule-visit")
    public Result<ApplicationResponseDTO> scheduleHomeVisit(
            @Parameter(description = "申请ID") @PathVariable Long id,
            @Parameter(description = "家访日期") @RequestParam LocalDate visitDate) {
        ApplicationResponseDTO application = applicationService.scheduleHomeVisit(id, visitDate);
        return Result.success("家访已安排", application);
    }

    @Operation(summary = "批准领养（管理端）")
    @PutMapping("/{id}/approve")
    public Result<ApplicationResponseDTO> approveApplication(
            @Parameter(description = "申请ID") @PathVariable Long id,
            @Parameter(description = "备注") @RequestParam(required = false) String comment) {
        ApplicationResponseDTO application = applicationService.approveApplication(id, comment);
        return Result.success("申请已批准", application);
    }

    @Operation(summary = "拒绝申请（管理端）")
    @PutMapping("/{id}/reject")
    public Result<ApplicationResponseDTO> rejectApplication(
            @Parameter(description = "申请ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String comment) {
        ApplicationResponseDTO application = applicationService.rejectApplication(id, comment);
        return Result.success("申请已拒绝", application);
    }

    @Operation(summary = "取消申请")
    @PutMapping("/{id}/cancel")
    public Result<ApplicationResponseDTO> cancelApplication(
            @Parameter(description = "申请ID") @PathVariable Long id,
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        ApplicationResponseDTO application = applicationService.cancelApplication(id, userId);
        return Result.success("申请已取消", application);
    }

    @Operation(summary = "完成领养（管理端）")
    @PutMapping("/{id}/complete")
    public Result<ApplicationResponseDTO> completeAdoption(
            @Parameter(description = "申请ID") @PathVariable Long id) {
        ApplicationResponseDTO application = applicationService.completeAdoption(id);
        return Result.success("领养已完成", application);
    }

    @Operation(summary = "获取救助站的申请列表（管理端）")
    @GetMapping("/shelter/{shelterId}")
    public Result<List<ApplicationResponseDTO>> getApplicationsByShelter(
            @Parameter(description = "救助站ID") @PathVariable Long shelterId,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Long current,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Long size) {
        List<ApplicationResponseDTO> applications = applicationService.getApplicationsByShelterId(shelterId, current, size);
        return Result.success(applications);
    }
}
