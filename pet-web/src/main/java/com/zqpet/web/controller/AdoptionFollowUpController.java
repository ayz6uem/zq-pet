package com.zqpet.web.controller;

import com.zqpet.common.response.Result;
import com.zqpet.entity.dto.FollowUpCreateDTO;
import com.zqpet.entity.dto.FollowUpResponseDTO;
import com.zqpet.service.AdoptionFollowUpService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "回访管理", description = "领养回访相关 API")
@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class AdoptionFollowUpController {

    private final AdoptionFollowUpService followUpService;

    @Operation(summary = "创建回访记录")
    @PostMapping("/{id}/follow-up")
    public Result<FollowUpResponseDTO> createFollowUp(
            @Parameter(description = "申请ID") @PathVariable Long id,
            @Valid @RequestBody FollowUpCreateDTO dto) {
        dto.setApplicationId(id);
        FollowUpResponseDTO followUp = followUpService.createFollowUp(dto);
        return Result.success("回访记录创建成功", followUp);
    }

    @Operation(summary = "获取回访记录列表")
    @GetMapping("/{id}/follow-ups")
    public Result<List<FollowUpResponseDTO>> getFollowUps(
            @Parameter(description = "申请ID") @PathVariable Long id) {
        List<FollowUpResponseDTO> followUps = followUpService.getFollowUpsByApplicationId(id);
        return Result.success(followUps);
    }
}
