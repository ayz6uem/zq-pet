package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "养宠经验级别")
public enum ExperienceLevel {

    FIRST_TIME("FIRST_TIME", "第一次养宠", 5),
    BEGINNER("BEGINNER", "新手", 7),
    EXPERIENCED("EXPERIENCED", "经验丰富", 10);

    private final String code;
    private final String desc;
    private final int matchingScore;

    public static ExperienceLevel fromCode(String code) {
        if (code == null) {
            return FIRST_TIME;
        }
        for (ExperienceLevel level : values()) {
            if (level.code.equalsIgnoreCase(code)) {
                return level;
            }
        }
        return FIRST_TIME;
    }
}
