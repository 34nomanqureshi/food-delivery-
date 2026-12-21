from locust import HttpUser, task, between


class CraveDashApiUser(HttpUser):
    wait_time = between(0.2, 0.8)

    @task(3)
    def list_restaurants(self):
        self.client.get('/api/v1/restaurants/')

    @task(3)
    def list_foods(self):
        self.client.get('/api/v1/foods/')

    @task(2)
    def search_foods(self):
        self.client.get('/api/v1/foods/search/?search=biryani')

    @task(2)
    def list_categories(self):
        self.client.get('/api/v1/foods/categories/')

    @task(1)
    def active_coupons(self):
        self.client.get('/api/v1/coupons/active/')
