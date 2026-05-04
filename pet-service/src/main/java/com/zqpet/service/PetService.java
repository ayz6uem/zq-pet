package com.zqpet.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zqpet.entity.dto.PetCreateDTO;
import com.zqpet.entity.dto.PetQueryDTO;
import com.zqpet.entity.dto.PetResponseDTO;
import com.zqpet.entity.dto.PetUpdateDTO;
import com.zqpet.entity.entity.Pet;

import java.util.List;

public interface PetService {

    PetResponseDTO createPet(PetCreateDTO dto);

    PetResponseDTO updatePet(Long petId, PetUpdateDTO dto);

    PetResponseDTO getPetById(Long petId);

    Pet getPetEntityById(Long petId);

    Page<PetResponseDTO> queryPets(PetQueryDTO query);

    List<PetResponseDTO> getRecommendedPets(int limit);

    boolean updatePetStatus(Long petId, com.zqpet.entity.enums.PetStatus status);

    List<Pet> getPetsByShelterId(Long shelterId);
}
