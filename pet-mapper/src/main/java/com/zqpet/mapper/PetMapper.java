package com.zqpet.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.zqpet.entity.entity.Pet;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PetMapper extends BaseMapper<Pet> {
}
