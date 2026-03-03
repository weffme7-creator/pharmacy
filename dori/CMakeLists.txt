cmake_minimum_required(VERSION 3.15)
project(aptekapp)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)

# Fetch nlohmann_json
FetchContent_Declare(json
  URL https://github.com/nlohmann/json/releases/download/v3.11.2/json.tar.xz
)
FetchContent_MakeAvailable(json)

# Fetch Crow
FetchContent_Declare(Crow
  GIT_REPOSITORY https://github.com/CrowCpp/Crow.git
  GIT_TAG v1.2.0
)
FetchContent_MakeAvailable(Crow)

# We link ws2_32 on Windows for ASIO network functionality
add_executable(aptekapp main.cpp)
target_link_libraries(aptekapp PRIVATE Crow::Crow nlohmann_json::nlohmann_json)

if(WIN32)
    target_link_libraries(aptekapp PRIVATE ws2_32)
endif()
