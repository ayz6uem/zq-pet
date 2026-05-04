package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "宠物物种")
public enum Species {

    CAT("CAT", "猫"),
    DOG("DOG", "狗"),
    RABBIT("RABBIT", "兔子"),
    HAMSTER("HAMSTER", "仓鼠"),
    BIRD("BIRD", "鸟类"),
    OTHER("OTHER", "其他");

    private final String code;
    private final String desc;

    public static Species fromCode(String code) {
        if (code == null) {
            return OTHER;
        }
        for (Species species : values()) {
            if (species.code.equalsIgnoreCase(code)) {
                return species;
            }
        }
        return OTHER;
    }
}
