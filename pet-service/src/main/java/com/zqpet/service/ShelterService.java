package com.zqpet.service;

import com.zqpet.entity.dto.ShelterResponseDTO;
import com.zqpet.entity.entity.Shelter;

import java.util.List;

public interface ShelterService {

    List<ShelterResponseDTO> getAllActiveShelters();

    ShelterResponseDTO getShelterById(Long shelterId);

    Shelter getShelterEntityById(Long shelterId);

    List<ShelterResponseDTO> getSheltersNearby(BigDecimal latitude, BigDecimal longitude, Double radiusKm);
}
