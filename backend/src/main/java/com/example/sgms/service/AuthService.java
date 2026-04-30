package com.example.sgms.service;

import com.example.sgms.dto.LoginRequest;
import com.example.sgms.dto.UserDto;
import com.example.sgms.entity.User;
import com.example.sgms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    public UserDto login(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            // In a real application, use password encoder like BCrypt.
            if (user.getPassword().equals(request.getPassword())) {
                return new UserDto(user);
            }
        }
        throw new RuntimeException("Invalid email or password");
    }

    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
