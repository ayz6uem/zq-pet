package com.zqpet.common.constants;

import java.time.format.DateTimeFormatter;

public class CommonConstants {

    public static final String DEFAULT_PAGE = "1";
    public static final String DEFAULT_PAGE_SIZE = "10";
    public static final int MAX_PAGE_SIZE = 100;

    public static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    public static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    public static final String CACHE_KEY_PREFIX = "zqpet:";
    public static final String PET_DETAIL_CACHE_KEY = CACHE_KEY_PREFIX + "pet:detail:";
    public static final String SHELTER_DETAIL_CACHE_KEY = CACHE_KEY_PREFIX + "shelter:detail:";

    public static final int CACHE_EXPIRE_MINUTES = 30;
    public static final int CACHE_MAX_SIZE = 1000;

    public static final String STATUS_AVAILABLE = "AVAILABLE";
    public static final String STATUS_ADOPTED = "ADOPTED";
    public static final String STATUS_RESERVED = "RESERVED";
    public static final String STATUS_IN_TREATMENT = "IN_TREATMENT";

    public static final String APPLICATION_STATUS_SUBMITTED = "SUBMITTED";
    public static final String APPLICATION_STATUS_UNDER_REVIEW = "UNDER_REVIEW";
    public static final String APPLICATION_STATUS_HOME_VISIT_SCHEDULED = "HOME_VISIT_SCHEDULED";
    public static final String APPLICATION_STATUS_APPROVED = "APPROVED";
    public static final String APPLICATION_STATUS_ADOPTED = "ADOPTED";
    public static final String APPLICATION_STATUS_REJECTED = "REJECTED";
    public static final String APPLICATION_STATUS_CANCELLED = "CANCELLED";

    public static final int FOLLOW_UP_WEEK_DAYS = 7;
    public static final int FOLLOW_UP_MONTH_DAYS = 30;
    public static final int FOLLOW_UP_THREE_MONTH_DAYS = 90;

    public static final int MATCHING_SCORE_MAX = 100;
    public static final int MATCHING_SCORE_MIN = 0;
}
