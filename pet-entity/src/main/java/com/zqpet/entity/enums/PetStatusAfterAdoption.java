package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "领养后宠物状态")
public enum PetStatusAfterAdoption {

    ADJUSTING_WELL("ADJUSTING_WELL", "适应良好"),
    NEEDS_SUPPORT("NEEDS_SUPPORT", "需要支持"),
    CONCERN("CONCERN", "需要关注");

    private final String code;
    private final String desc;

    public static PetStatusAfterAdoption fromCode(String code) {
        if (code == null) {
            return ADJUSTING_WELL;
        }
        for (PetStatusAfterAdoption status : values()) {
            if (status.code.equalsIgnoreCase(code)) {
                return status;
            }
        }
        return ADJUSTING_WELL;
    }
}
