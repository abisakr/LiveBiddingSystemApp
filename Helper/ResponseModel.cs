namespace Live_Bidding_System_App.Helper
{
    public class ResponseModel<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public T? Data { get; set; }  // Nullable type, can be null when not needed
    }
}