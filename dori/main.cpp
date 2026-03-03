#include "include/crow.h"
#include "include/nlohmann_json.hpp"
#include <fstream>
#include <iostream>
#include <cstdlib>

using json = nlohmann::json;

json load_data(const std::string& path) {
    std::ifstream f(path);
    if (!f.is_open()) {
        std::cerr << "Could not open " << path << std::endl;
        return json::array();
    }
    json data;
    f >> data;
    return data;
}

void save_data(const std::string& path, const json& data) {
    std::ofstream f(path);
    if (f.is_open()) {
        f << data.dump(4);
    } else {
        std::cerr << "Could not open " << path << " for writing" << std::endl;
    }
}

int main() {
    crow::SimpleApp app;

    // We'll load our data.json to serve in the API
    json medicine_data = load_data("data.json");

    app.route_dynamic("/api/medicines")([&medicine_data]() {
        crow::response res;
        res.set_header("Content-Type", "application/json");
        res.body = medicine_data.dump();
        return res;
    });

    app.route_dynamic("/api/medicines/<int>").methods(crow::HTTPMethod::Put)
    ([&medicine_data](const crow::request& req, int id) {
        try {
            json req_body = json::parse(req.body);
            bool found = false;
            for (auto& med : medicine_data) {
                if (med["id"] == id) {
                    if (req_body.contains("name")) med["name"] = req_body["name"];
                    if (req_body.contains("description")) med["description"] = req_body["description"];
                    if (req_body.contains("price")) med["price"] = req_body["price"];
                    if (req_body.contains("image")) med["image"] = req_body["image"];
                    if (req_body.contains("category")) med["category"] = req_body["category"];
                    found = true;
                    break;
                }
            }
            if (found) {
                save_data("data.json", medicine_data);
                
                crow::response res(200, "{\"status\":\"success\"}");
                res.set_header("Content-Type", "application/json");
                return res;
            }
            
            crow::response res(404, "{\"error\":\"Not Found\"}");
            res.set_header("Content-Type", "application/json");
            return res;
        } catch (...) {
            crow::response res(400, "{\"error\":\"Invalid JSON\"}");
            res.set_header("Content-Type", "application/json");
            return res;
        }
    });

    app.route_dynamic("/api/medicines/<int>").methods(crow::HTTPMethod::Delete)
    ([&medicine_data](int id) {
        bool found = false;
        for (auto it = medicine_data.begin(); it != medicine_data.end(); ++it) {
            if ((*it)["id"] == id) {
                medicine_data.erase(it);
                found = true;
                break;
            }
        }
        if (found) {
            save_data("data.json", medicine_data);
            crow::response res(200, "{\"status\":\"success\"}");
            res.set_header("Content-Type", "application/json");
            return res;
        }
        crow::response res(404, "{\"error\":\"Not Found\"}");
        res.set_header("Content-Type", "application/json");
        return res;
    });
    app.route_dynamic("/api/medicines").methods(crow::HTTPMethod::Post)
    ([&medicine_data](const crow::request& req) {
        try {
            json req_body = json::parse(req.body);
            
            // Generate simple ID by finding max ID
            int new_id = 1;
            for (const auto& med : medicine_data) {
                int current_id = med["id"].get<int>();
                if (current_id >= new_id) {
                    new_id = current_id + 1;
                }
            }

            json new_med = {
                {"id", new_id},
                {"name", req_body.value("name", "New Medicine")},
                {"description", req_body.value("description", "")},
                {"price", req_body.value("price", 0.0)},
                {"image", req_body.value("image", "https://images.unsplash.com/photo-1584308666744-24d5e4b2d5cb?auto=format&fit=crop&q=80&w=300")},
                {"category", req_body.value("category", "Uncategorized")}
            };

            medicine_data.push_back(new_med);
            save_data("data.json", medicine_data);

            crow::response res(201, new_med.dump());
            res.set_header("Content-Type", "application/json");
            return res;
            
        } catch (...) {
            crow::response res(400, "{\"error\":\"Invalid JSON\"}");
            res.set_header("Content-Type", "application/json");
            return res;
        }
    });

    app.route_dynamic("/api/checkout").methods(crow::HTTPMethod::Post)
    ([](const crow::request& req) {
        auto req_body = crow::json::load(req.body);
        if (!req_body) {
            return crow::response(400, "Invalid JSON");
        }
        
        std::cout << "--- Checkout Request Received ---" << std::endl;
        std::cout << req.body << std::endl;
        
        crow::json::wvalue res_body;
        res_body["status"] = "success";
        res_body["message"] = "Order placed successfully!";
        
        return crow::response(200, res_body);
    });

    // Static files route.
    // If a request misses the API, serve from public folder
    app.route_dynamic("/")
    ([]() {
        crow::response res;
        res.set_static_file_info("public/index.html");
        return res;
    });

    app.route_dynamic("/<path>")
    ([](const crow::request& req, crow::response& res, std::string path){
        res.set_static_file_info("public/" + path);
        res.end();
    });

    std::cout << "Starting Pharmacy Server on port 8080..." << std::endl;
#ifdef _WIN32
    system("start http://localhost:8080");
#endif
    app.bindaddr("0.0.0.0").port(8080).multithreaded().run();

    return 0;
}
