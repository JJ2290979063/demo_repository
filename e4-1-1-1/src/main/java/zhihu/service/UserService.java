package zhihu.service;

import zhihu.model.User;

public interface UserService {
    User register(String phoneOrEmail, String password);
    User login(String phoneOrEmail, String password);
}
