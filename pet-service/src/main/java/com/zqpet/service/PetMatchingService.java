package com.zqpet.service;

import com.zqpet.entity.dto.MatchingResultDTO;
import com.zqpet.entity.entity.AdopterProfile;
import com.zqpet.entity.entity.Pet;
import com.zqpet.entity.entity.PetMatchingScore;

import java.util.List;

public interface PetMatchingService {

    PetMatchingScore calculateMatchScore(Pet pet, AdopterProfile adopter);

    List<PetMatchingScore.MatchingFactor> calculateMatchingFactors(Pet pet, AdopterProfile adopter);

    int calculateTotalScore(List<PetMatchingScore.MatchingFactor> factors);

    List<MatchingResultDTO> getMatchingPetsForAdopter(Long adopterId, int limit);

    List<MatchingResultDTO> getMatchingPetsForAdopter(AdopterProfile adopter, int limit);
}
