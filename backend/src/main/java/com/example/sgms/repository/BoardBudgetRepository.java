package com.example.sgms.repository;

import com.example.sgms.entity.BoardBudget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BoardBudgetRepository extends JpaRepository<BoardBudget, Long> {
    BoardBudget findByBoardId(Long boardId);
}
