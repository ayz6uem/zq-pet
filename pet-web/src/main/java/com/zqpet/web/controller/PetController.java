package com.zqpet.web.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zqpet.common.response.PageResult;
import com.zqpet.common.response.Result;
import com.zqpet.entity.dto.PetCreateDTO;
import com.zqpet.entity.dto.PetQueryDTO;
import com.zqpet.entity.dto.PetResponseDTO;
import com.zqpet.entity.dto.PetUpdateDTO;
import com.zqpet.service.PetService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "宠物管理", description = "宠物相关 API")
@RestController
@RequestMapping("/api/pets")
@RequiredArgsConstructor
public class PetController {

    private final PetService petService;

    @Operation(summary = "获取宠物列表（多条件筛选、分页）")
    @GetMapping
    public Result<PageResult<PetResponseDTO>> getPets(
            @ModelAttribute PetQueryDTO query) {
        Page<PetResponseDTO> page = petService.queryPets(query);

        PageResult<PetResponseDTO> result = PageResult.of(
                page.getRecords(),
                page.getTotal(),
                page.getCurrent(),
                page.getSize()
        );

        return Result.success(result);
    }

    @Operation(summary = "获取推荐宠物")
    @GetMapping("/recommended")
    public Result<List<PetResponseDTO>> getRecommendedPets(
            @Parameter(description = "推荐数量") @RequestParam(defaultValue = "10") int limit) {
        List<PetResponseDTO> pets = petService.getRecommendedPets(limit);
        return Result.success(pets);
    }

    @Operation(summary = "获取宠物详情")
    @GetMapping("/{id}")
    public Result<PetResponseDTO> getPetById(
            @Parameter(description = "宠物ID") @PathVariable Long id) {
        PetResponseDTO pet = petService.getPetById(id);
        return Result.success(pet);
    }

    @Operation(summary = "发布宠物（救助站）")
    @PostMapping
    public Result<PetResponseDTO> createPet(
            @Valid @RequestBody PetCreateDTO dto) {
        PetResponseDTO pet = petService.createPet(dto);
        return Result.success("发布成功", pet);
    }

    @Operation(summary = "更新宠物信息")
    @PutMapping("/{id}")
    public Result<PetResponseDTO> updatePet(
            @Parameter(description = "宠物ID") @PathVariable Long id,
            @Valid @RequestBody PetUpdateDTO dto) {
        PetResponseDTO pet = petService.updatePet(id, dto);
        return Result.success("更新成功", pet);
    }
}
