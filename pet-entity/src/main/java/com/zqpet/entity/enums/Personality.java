package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "性格类型")
public enum Personality {

    FRIENDLY("FRIENDLY", "亲人"),
    SHY("SHY", "害羞"),
    ENERGETIC("ENERGETIC", "活泼"),
    CALM("CALM", "安静"),
    PLAYFUL("PLAYFUL", "爱玩");

    private final String code;
    private final String desc;

    public static Personality fromCode(String code) {
        if (code == null) {
            return FRIENDLY;
        }
        for (Personality personality : values()) {
            if (personality.code.equalsIgnoreCase(code)) {
                return personality;
            }
        }
        return FRIENDLY;
    }
}
