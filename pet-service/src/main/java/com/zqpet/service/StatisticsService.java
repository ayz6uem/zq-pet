package com.zqpet.service;

import com.zqpet.entity.dto.StatisticsDTO;

public interface StatisticsService {

    StatisticsDTO getOverallStatistics();

    StatisticsDTO getShelterStatistics(Long shelterId);
}
