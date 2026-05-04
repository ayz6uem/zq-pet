package com.zqpet.entity.enums;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "住房类型")
public enum HousingType {

    HOUSE("HOUSE", "独栋房屋", 10),
    APARTMENT("APARTMENT", "公寓", 8),
    DORM("DORM", "宿舍", 5);

    private final String code;
    private final String desc;
    private final int matchingScore;

    public static HousingType fromCode(String code) {
        if (code == null) {
            return APARTMENT;
        }
        for (HousingType type : values()) {
            if (type.code.equalsIgnoreCase(code)) {
                return type;
            }
        }
        return APARTMENT;
    }
}
