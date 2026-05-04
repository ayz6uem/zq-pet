package com.zqpet.web.controller;

import com.zqpet.common.response.Result;
import com.zqpet.entity.dto.MatchingResultDTO;
import com.zqpet.service.AdopterProfileService;
import com.zqpet.service.PetMatchingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "智能匹配", description = "宠物智能匹配推荐 API")
@RestController
@RequestMapping("/api/pets")
@RequiredArgsConstructor
public class PetMatchingController {

    private final PetMatchingService matchingService;
    private final AdopterProfileService adopterProfileService;

    @Operation(summary = "智能匹配推荐（基于领养人资料）")
    @GetMapping("/matching")
    public Result<List<MatchingResultDTO>> getMatchingPets(
            @Parameter(description = "用户ID") @RequestParam Long userId,
            @Parameter(description = "推荐数量") @RequestParam(defaultValue = "10") int limit) {
        List<MatchingResultDTO> results = matchingService.getMatchingPetsForAdopter(userId, limit);
        return Result.success(results);
    }
}
