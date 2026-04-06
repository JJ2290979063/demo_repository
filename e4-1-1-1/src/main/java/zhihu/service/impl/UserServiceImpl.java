package zhihu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import zhihu.exception.BusinessException;
import zhihu.mapper.UserMapper;
import zhihu.model.User;
import zhihu.service.UserService;

import java.util.Date;

@Slf4j
@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public User register(String phoneOrEmail, String password) {
        log.info("User registration attempt: {}", phoneOrEmail);

        // Check if user already exists
        QueryWrapper<User> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("phone_or_email", phoneOrEmail);
        if (userMapper.selectCount(queryWrapper) > 0) {
            log.warn("User already exists: {}", phoneOrEmail);
            throw new BusinessException("用户已存在");
        }

        User newUser = new User();
        newUser.setPhoneOrEmail(phoneOrEmail);
        newUser.setPassword(passwordEncoder.encode(password));
        newUser.setNickname(phoneOrEmail.split("@")[0]);
        newUser.setAvatarUrl("https://api.dicebear.com/7.x/avataaars/svg?seed=" + phoneOrEmail);
        newUser.setStatus(1);
        newUser.setCreateTime(new Date());

        userMapper.insert(newUser);
        log.info("User registered successfully: {}", phoneOrEmail);
        return newUser;
    }

    @Override
    public User login(String phoneOrEmail, String password) {
        log.info("User login attempt: {}", phoneOrEmail);

        QueryWrapper<User> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("phone_or_email", phoneOrEmail);

        User user = userMapper.selectOne(queryWrapper);
        if (user == null) {
            log.warn("User not found: {}", phoneOrEmail);
            throw new BusinessException("用户不存在");
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            log.warn("Invalid password for user: {}", phoneOrEmail);
            throw new BusinessException("密码错误");
        }

        if (user.getStatus() != 1) {
            log.warn("User account disabled: {}", phoneOrEmail);
            throw new BusinessException("账号已被禁用");
        }

        log.info("User logged in successfully: {}", phoneOrEmail);
        return user;
    }
}
